"""The daily janaiz reminder: one short message instead of the full list.

A long list in the same shape at the same hour stops being read. So each day
this shows one thing only, in a form that was not used in the last few days,
and at one of two hours. The full list stays available through /janaiz.

Only the names of recently used forms are kept in the state file: the
repository is public, so no person's name is stored or printed.

To change the wording, edit the texts below.
"""

import html
import random
from datetime import date, timedelta

from bot import janaiz

RECENT_FORMS = 4  # a form is not repeated until this many others were sent

# The reader's own name among the others. Kept rare so it never becomes routine:
# never within OWN_MIN_DAYS of the last time, then a small chance each evening
# (about once every seven weeks on average).
OWN_MIN_DAYS = 30
OWN_CHANCE = 1 / 20

ONE_PERSON = [
    "اسمٌ واحد من {count}.\nاقرأه ببطء، كما تحب أن يُقرأ اسمك.",
    "كان لهذا الاسم من يناديه به كل يوم.",
    "كل اسم في القائمة كان يومًا اسمًا خارجها، مثل اسمك الآن.",
]
NAMESAKE = [
    "الاسم الأول هو اسمك.\nالبقية فقط هي التي اختلفت اليوم.",
    "نودي اليوم للصلاة على من يحمل اسمك.\nلم تكن أنت المقصود. اليوم.",
]
# Always says that one name is not a deceased person's.
OWN_NAME = [
    "أحد هذه الأسماء لم يُصلَّ عليه بعد.",
    "أحد هذه الأسماء ليس في قائمة اليوم.\nصاحبه يقرأها الآن.",
]
ABSENT = [
    "بحثتَ عن اسمك؟\nليس بينها اليوم.",
    "اسمك ليس بينها.\n\nاليوم.",
    "ستُكتب قائمة غدٍ أيضًا.\nولا أحد يعرف أسماءها الليلة.",
]
BLANK_LINE = [
    "السطر الأخير لم يُكتب بعد.",
    "السطر الأخير محجوز.\nلا نعرف لمن، ولا متى.",
]
SOMEONE_YOU_LOVE = [
    "لو كان في قائمة الغد اسمٌ تحبه،\nفماذا كنت ستقول لصاحبه الليلة؟\n\nقله الليلة.",
    "فكّر في شخص واحد تؤجل الاتصال به.\nاسمه أيضًا ليس في القائمة. اليوم.",
]
ALOUD = [
    "اقرأ هذا الاسم بصوتٍ مسموع، مرة واحدة.\nثم قل اسمك كاملًا بعده.",
    "اقرأ الاسم بصوتك، وادعُ لصاحبه بالرحمة.\nسيأتي يومٌ يقرأ فيه غيرك اسمك.",
]
YEAR = [
    "في أول يومٍ من السنة لم يكن أيٌّ من هذه الأسماء قد كُتب.",
    "كلها كُتبت هذه السنة، اسمًا بعد اسم.\nوالقائمة مفتوحة.",
]
NONE_TODAY = "لا جنائز مسجّلة اليوم.\n\nيومٌ أُعطي لنا. لم يُلغَ شيء."


def send_hour(day: date, first_hour: int, last_hour: int) -> int:
    """One of the two evening runs, fixed for the day so that every run of
    that day agrees without storing anything."""
    return random.Random(f"janaiz-{day.isoformat()}").choice((first_hour, last_hour))


def own_name_due(last_sent: str | None, today: date) -> bool:
    """Whether tonight is one of the rare evenings for the reader's own name."""
    if last_sent and today - date.fromisoformat(last_sent) < timedelta(days=OWN_MIN_DAYS):
        return False
    return random.random() < OWN_CHANCE


def _people(data: dict) -> list[str]:
    return [n for p in data["prayers"] for k in ("men", "women", "children") for n in p[k]]


def _first(name: str) -> str:
    tokens = janaiz._tokens(name)
    return tokens[0] if tokens else ""


def _show(name: str) -> str:
    return html.escape(name.replace("ط /", "").replace("ط/", "").strip())


def _year_total(data: dict) -> str | None:
    """The site's count since January 1, once it is large enough to mean much."""
    value = next((v for k, v in data["stats"] if "السنة الميلادية" in k), "")
    digits = "".join(c for c in value if c.isdigit())
    return value if digits and int(digits) >= 300 else None


def build(
    data: dict, my_name: str = "", recent: list[str] | None = None, own_name: bool = False
) -> tuple[str, str]:
    """Return (form, message). `form` is what the caller remembers.
    `own_name` asks for the rare form that lists my_name among the others."""
    link = f'\n\n<a href="{janaiz.JANAIZ_URL}">القائمة كاملة</a>'
    people = _people(data)
    if not people:
        return "none", NONE_TODAY + link

    if own_name and my_name.strip():
        shown = random.sample(people, min(3, len(people))) + [my_name]
        random.shuffle(shown)
        lines = "\n".join(f"• {_show(n)}" for n in shown)
        return "own", f"{lines}\n\n{random.choice(OWN_NAME)}{link}"

    count = janaiz._count_label(len(people))
    person = f"🕊 <b>{_show(random.choice(people))}</b>"
    mine = _first(my_name)
    namesakes = [n for n in people if mine and _first(n) == mine]
    year = _year_total(data)

    forms = {
        "one": lambda: f"{person}\n\n" + random.choice(ONE_PERSON).format(count=count),
        "absent": lambda: f"🕊 <b>{count}</b>\n\n" + random.choice(ABSENT),
        "blank": lambda: "\n".join(
            f"• {_show(n)}" for n in random.sample(people, min(3, len(people)))
        ) + "\n• ........................\n\n" + random.choice(BLANK_LINE),
        "love": lambda: random.choice(SOMEONE_YOU_LOVE),
        "aloud": lambda: f"{person}\n\n" + random.choice(ALOUD),
    }
    if year:
        forms["year"] = lambda: f"🕊 <b>{html.escape(year)}</b>\n\n" + random.choice(YEAR)
    if namesakes:
        forms["namesake"] = lambda: (
            f"🕊 <b>{_show(random.choice(namesakes))}</b>\n\n" + random.choice(NAMESAKE)
        )

    used = (recent or [])[-RECENT_FORMS:]
    fresh = [f for f in forms if f not in used]
    # Sharing a first name is the strongest reminder, so it goes first.
    form = "namesake" if "namesake" in fresh else random.choice(fresh)
    return form, forms[form]() + link
