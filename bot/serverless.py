"""Stateless entry point meant to be run periodically by GitHub Actions.

Unlike bot/main.py (a long-running polling process), this script does one
pass and exits: it fetches any new Telegram updates since last run, handles
commands, tops up each subscriber's random daily schedule, sends whatever
reminders are due, and persists everything to data/state.json so the next
run (a fresh GitHub Actions job, minutes or hours later) can pick up where
this one left off. The workflow that calls this script is responsible for
committing the updated state file back to the repository.
"""

import json
import os
import random
import urllib.error
import urllib.request
from datetime import date, datetime, time as dt_time, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

from bot import janaiz, janaiz_daily
import html

from bot.messages import get_random_indexed, get_random_message

def _env(name: str, default: str) -> str:
    # GitHub Actions sets the env var to an empty string when the
    # referenced `vars.*` context key doesn't exist, rather than leaving
    # it unset, so a plain os.environ.get(name, default) wouldn't fall
    # back correctly.
    return os.environ.get(name) or default


BOT_TOKEN = os.environ["BOT_TOKEN"]
TZ = ZoneInfo(_env("TZ_NAME", "Asia/Riyadh"))

ACTIVE_HOUR_START = int(_env("ACTIVE_HOUR_START", "9"))
ACTIVE_HOUR_END = int(_env("ACTIVE_HOUR_END", "23"))
MIN_DAILY_REMINDERS = int(_env("MIN_DAILY_REMINDERS", "2"))
MAX_DAILY_REMINDERS = int(_env("MAX_DAILY_REMINDERS", "3"))
MIN_GAP_MINUTES = int(_env("MIN_GAP_MINUTES", "60"))

# One Marcus Aurelius quote per day at this fixed local time.
QUOTE_HOUR = int(_env("QUOTE_HOUR", "14"))
QUOTE_MINUTE = int(_env("QUOTE_MINUTE", "0"))
# The daily quote is paused for now. Set the QUOTES_ENABLED repository variable
# to "true" to resume it. /now still sends a quote on demand either way.
QUOTES_ENABLED = _env("QUOTES_ENABLED", "false").strip().lower() == "true"
SCHEDULE_VERSION = 2  # bump to force today's schedule to be recomputed

# Management page (GitHub Pages) where a quote can be corrected by its number.
QUOTES_PAGE_URL = _env("QUOTES_PAGE_URL", "https://newsaleh.github.io/InTheMoment/docs/")

# Daily janaiz summary (Al-Rajhi Mosque). Sent once per day at/after this time.
JANAIZ_HOUR = int(_env("JANAIZ_HOUR", "20"))
JANAIZ_MINUTE = int(_env("JANAIZ_MINUTE", "0"))
# If the site keeps failing until this hour, send a short fallback with the link.
JANAIZ_GIVE_UP_HOUR = int(_env("JANAIZ_GIVE_UP_HOUR", "22"))
# "short": one varied reminder at JANAIZ_HOUR or JANAIZ_GIVE_UP_HOUR.
# "full": the whole list of names at JANAIZ_HOUR.
JANAIZ_MODE = _env("JANAIZ_MODE", "short")
# For the namesake reminder (first name only) and the rare own-name one (shown
# as written). Put the full name in a MY_NAME secret, which overrides this.
MY_NAME = _env("MY_NAME", "صالح")

STATE_PATH = Path(__file__).resolve().parent.parent / "data" / "state.json"
API_URL = f"https://api.telegram.org/bot{BOT_TOKEN}/{{method}}"

DAILY_LINE = (
    "سأرسل لك اقتباسًا واحدًا يوميًا الساعة 2 ظهرًا، وجنائز جامع الراجحي الساعة 8 مساءً بعد صلاة العشاء.\n"
    if QUOTES_ENABLED
    else "الاقتباس اليومي متوقف حاليًا، وسأرسل لك جنائز جامع الراجحي الساعة 8 مساءً بعد صلاة العشاء.\n"
)

WELCOME = (
    "أهلًا بك 🌿\n\n"
    "أنا بوت صغير مهمتي الوحيدة أن أذكّرك، بين الحين والآخر، بأن تعيش اللحظة "
    "التي أنت فيها الآن، وبأننا جميعًا فانون عاجلًا أم آجلًا. أرسل لك اقتباساتٍ "
    "من كتاب «التأملات» لماركوس أوريليوس.\n\n"
    f"{DAILY_LINE}"
    "(ملاحظة: هذا البوت يعمل عبر فحص دوري كل بضع دقائق، فقد يتأخر ردي "
    "على أوامرك قليلًا وليس فوريًا.)\n\n"
    "الأوامر المتاحة:\n"
    "/now — أرسل لي تذكيرًا الآن\n"
    "/janaiz — جنائز جامع الراجحي اليوم\n"
    "/stop — أوقف التذكيرات\n"
    "/help — عرض هذه الرسالة"
)
STOP_MSG = "تم إيقاف التذكيرات. يمكنك إعادة تفعيلها في أي وقت عبر /start 🌙"


def _call(method: str, **params):
    url = API_URL.format(method=method)
    data = json.dumps(params).encode()
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return json.loads(resp.read().decode())
    except urllib.error.URLError as exc:
        print(f"Telegram API call failed ({method}): {exc}")
        return {"ok": False}


def load_state() -> dict:
    if STATE_PATH.exists():
        return json.loads(STATE_PATH.read_text())
    return {"offset": 0, "subscribers": {}}


def save_state(state: dict) -> None:
    STATE_PATH.parent.mkdir(parents=True, exist_ok=True)
    STATE_PATH.write_text(json.dumps(state, ensure_ascii=False, indent=2) + "\n")


def pick_times_for_day(now: datetime) -> list[datetime]:
    """One quote per day at QUOTE_HOUR:QUOTE_MINUTE (skipped if already past)."""
    today = now.astimezone(TZ).date()
    at = datetime.combine(today, dt_time(QUOTE_HOUR, QUOTE_MINUTE), tzinfo=TZ)
    return [at] if at >= now - timedelta(minutes=1) else []


def handle_updates(state: dict, now: datetime) -> None:
    result = _call("getUpdates", offset=state["offset"] + 1, timeout=0)
    if not result.get("ok"):
        return

    for update in result.get("result", []):
        state["offset"] = max(state["offset"], update["update_id"])
        message = update.get("message")
        if not message or "text" not in message:
            continue

        chat_id = str(message["chat"]["id"])
        text = message["text"].strip()

        if text.startswith("/start"):
            sub = state["subscribers"].setdefault(chat_id, {})
            sub["active"] = True
            sub.setdefault("schedule_date", None)
            sub.setdefault("today_times", [])
            sub.setdefault("sent_times", [])
            sub.setdefault("last_message", None)
            _call("sendMessage", chat_id=int(chat_id), text=WELCOME)
        elif text.startswith("/stop"):
            sub = state["subscribers"].get(chat_id)
            if sub:
                sub["active"] = False
            _call("sendMessage", chat_id=int(chat_id), text=STOP_MSG)
        elif text.startswith("/now"):
            send_quote(chat_id)
        elif text.startswith("/janaiz"):
            _send_janaiz([chat_id])
        elif text.startswith("/help"):
            _call("sendMessage", chat_id=int(chat_id), text=WELCOME)


def refresh_daily_schedules(state: dict, now: datetime) -> None:
    today_str = now.astimezone(TZ).date().isoformat()
    for sub in state["subscribers"].values():
        if not sub.get("active"):
            continue
        if sub.get("schedule_date") != today_str or sub.get("schedule_version") != SCHEDULE_VERSION:
            times = pick_times_for_day(now)
            sub["schedule_date"] = today_str
            sub["today_times"] = [t.isoformat() for t in times]
            sub["sent_times"] = []
            sub["schedule_version"] = SCHEDULE_VERSION


def quote_html(number: int, text: str) -> str:
    link = f"{QUOTES_PAGE_URL}?q={number}"
    return f'{html.escape(text)}\n\n<a href="{link}">✏️ تعديل الاقتباس #{number}</a>'


def send_quote(chat_id: str, exclude: str | None = None) -> str | None:
    number, text = get_random_indexed(exclude=exclude)
    response = _call(
        "sendMessage",
        chat_id=int(chat_id),
        text=quote_html(number, text),
        parse_mode="HTML",
        disable_web_page_preview=True,
    )
    return text if response.get("ok") else None


def send_due_reminders(state: dict, now: datetime) -> None:
    if not QUOTES_ENABLED:
        return
    for chat_id, sub in state["subscribers"].items():
        if not sub.get("active"):
            continue
        for t_str in sub.get("today_times", []):
            if t_str in sub.get("sent_times", []):
                continue
            if datetime.fromisoformat(t_str) > now:
                continue
            text = send_quote(chat_id, exclude=sub.get("last_message"))
            if text:
                sub["sent_times"].append(t_str)
                sub["last_message"] = text


def _send_html(chat_id: str, text: str) -> bool:
    response = _call(
        "sendMessage",
        chat_id=int(chat_id),
        text=text,
        parse_mode="HTML",
        disable_web_page_preview=True,
    )
    return bool(response.get("ok"))


def _send_janaiz(chat_ids: list[str], allow_fallback: bool = True) -> bool:
    try:
        messages = janaiz.build_messages()
    except Exception as exc:  # network error, site change, etc.
        print(f"Janaiz fetch/parse failed: {exc}")
        if not allow_fallback:
            return False
        messages = [janaiz.FALLBACK]
    for chat_id in chat_ids:
        for text in messages:
            _send_html(chat_id, text)
    return True


def _subscriber_name(chat_id: str) -> str:
    # With no MY_NAME, ask Telegram at send time and do not store the answer.
    if MY_NAME:
        return MY_NAME
    chat = _call("getChat", chat_id=int(chat_id)).get("result") or {}
    return chat.get("first_name", "")


def _send_short_janaiz(
    state: dict, chat_ids: list[str], allow_fallback: bool, today: date
) -> bool:
    try:
        data = janaiz.parse(janaiz.fetch_html())
    except Exception as exc:  # network error, site change, etc.
        print(f"Janaiz fetch/parse failed: {exc}")
        if not allow_fallback:
            return False
        for chat_id in chat_ids:
            _send_html(chat_id, janaiz.FALLBACK)
        return True
    for chat_id in chat_ids:
        sub = state["subscribers"][chat_id]
        recent = sub.get("janaiz_recent", [])
        form, text = janaiz_daily.build(
            data,
            _subscriber_name(chat_id),
            recent,
            own_name=janaiz_daily.own_name_due(sub.get("janaiz_own_last"), today),
        )
        if _send_html(chat_id, text):
            sub["janaiz_recent"] = (recent + [form])[-janaiz_daily.RECENT_FORMS:]
            if form == "own":
                sub["janaiz_own_last"] = today.isoformat()
    return True


def send_daily_janaiz(state: dict, now: datetime) -> None:
    today_str = now.date().isoformat()
    if state.get("janaiz_last_date") == today_str:
        return
    short = JANAIZ_MODE != "full"
    hour = JANAIZ_HOUR
    if short:
        hour = janaiz_daily.send_hour(now.date(), JANAIZ_HOUR, JANAIZ_GIVE_UP_HOUR)
    if (now.hour, now.minute) < (hour, JANAIZ_MINUTE):
        return
    chat_ids = [cid for cid, sub in state["subscribers"].items() if sub.get("active")]
    if not chat_ids:
        return
    give_up = now.hour >= JANAIZ_GIVE_UP_HOUR
    if short:
        sent = _send_short_janaiz(state, chat_ids, allow_fallback=give_up, today=now.date())
    else:
        sent = _send_janaiz(chat_ids, allow_fallback=give_up)
    if sent:
        state["janaiz_last_date"] = today_str


def preview_own_name(state: dict) -> None:
    """Send the own-name form now, as a test. Changes no state."""
    data = janaiz.parse(janaiz.fetch_html())
    for chat_id, sub in state["subscribers"].items():
        if not sub.get("active"):
            continue
        name = _subscriber_name(chat_id)
        form, text = janaiz_daily.build(data, name, own_name=True)
        ok = _send_html(chat_id, text)
        # The log is public: never print the name itself.
        print(f"Preview: form={form} sent={ok} full_name={len(name.split()) > 1}")
        if not ok:
            raise SystemExit(1)


def main() -> None:
    now = datetime.now(TZ)
    state = load_state()
    if os.environ.get("PREVIEW_OWN_NAME") == "true":
        preview_own_name(state)
        return
    handle_updates(state, now)
    refresh_daily_schedules(state, now)
    send_due_reminders(state, now)
    send_daily_janaiz(state, now)
    save_state(state)


if __name__ == "__main__":
    main()
