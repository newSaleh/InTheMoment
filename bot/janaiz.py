"""Daily janaiz (funeral prayers) summary from Al-Rajhi Mosque, Riyadh.

Fetches https://riyadh.rm.org.sa/janaiz (server-rendered HTML), parses the
names per prayer split into men / women / children, plus the site's own
statistics, and formats one Telegram (HTML parse mode) message.

Uses only the standard library so the GitHub Actions job needs no installs.
Nothing fetched here is written to the repository.
"""

import html
import re
import urllib.request

JANAIZ_URL = "https://riyadh.rm.org.sa/janaiz"

_ROW_CLASSES = {"menRow": "men", "womenRow": "women", "childrenRow": "children"}
_GROUP_TITLES = (("men", "👨 الرجال"), ("women", "👩 النساء"), ("children", "👶 الأطفال"))
_PRAYER_ICONS = {"الفجر": "🌅", "الظهر": "☀️", "العصر": "🌤", "المغرب": "🌇", "العشاء": "🌙"}


def _clean(fragment: str) -> str:
    text = re.sub(r"<br\s*/?>", " ", fragment)
    text = re.sub(r"<[^>]+>", "", text)
    return re.sub(r"\s+", " ", html.unescape(text)).strip()


def fetch_html() -> str:
    req = urllib.request.Request(
        JANAIZ_URL,
        headers={"User-Agent": "Mozilla/5.0 (InTheMoment bot)", "Accept-Language": "ar"},
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read().decode("utf-8", errors="replace")


def parse(page: str) -> dict:
    data: dict = {"header": "", "total": "", "updated": "", "prayers": [], "stats": []}

    h2 = re.search(r"<h2[^>]*>\s*(جنائز يوم.*?)</h2>", page, re.S)
    if h2:
        # "جنائز يوم الأحد <br> 11 / 7 / 1448هـ <br> 13 جنازة"
        parts = [p for p in (_clean(x) for x in re.split(r"<br[^>]*>", h2.group(1))) if p]
        data["header"] = " ".join(parts[:-1]) if len(parts) > 1 else (parts[0] if parts else "")
        data["total"] = parts[-1] if len(parts) > 1 else ""

    upd = re.search(r"<h4[^>]*>\s*(آخر تحديث.*?)</h4>", page, re.S)
    if upd:
        data["updated"] = _clean(upd.group(1))

    # Each prayer's names live in a modal: <h3>جنائز صلاة X</h3> ... <table> rows.
    modal_starts = [m.start() for m in re.finditer(r'<div class="modal fade"', page)]
    modal_starts.append(len(page))
    for a, b in zip(modal_starts, modal_starts[1:]):
        block = page[a:b]
        title = re.search(r"<h3[^>]*>\s*جنائز صلاة\s*(.*?)</h3>", block, re.S)
        if title:
            prayer = {"name": _clean(title.group(1)), "men": [], "women": [], "children": []}
            for cls, row in re.findall(r'<tr class="(menRow|womenRow|childrenRow)"[^>]*>(.*?)</tr>', block, re.S):
                cells = re.findall(r"<td[^>]*>(.*?)</td>", row, re.S)
                if cells:
                    name = _clean(cells[0])
                    if name:
                        prayer[_ROW_CLASSES[cls]].append(name)
            data["prayers"].append(prayer)
        elif 'id="statisticsDiv"' in block:
            for row in re.findall(r"<tr[^>]*>(.*?)</tr>", block, re.S):
                cells = [_clean(c) for c in re.findall(r"<td[^>]*>(.*?)</td>", row, re.S)]
                if len(cells) >= 2 and cells[0]:
                    data["stats"].append((cells[0], cells[1]))
    # A page without the day header (or a header that counts funerals with no
    # names) is not the real list: treat it as a failed fetch so the next run
    # retries, instead of telling the user there are no funerals.
    if not data["header"]:
        raise ValueError("unexpected page: day header not found")
    m = re.search(r"\d+", data["total"])
    if m and int(m.group()) > 0 and not any(
        p[k] for p in data["prayers"] for k, _ in _GROUP_TITLES
    ):
        raise ValueError("unexpected page: header counts funerals but no names parsed")
    return data


def _count_label(n: int) -> str:
    if n == 1:
        return "جنازة واحدة"
    if n == 2:
        return "جنازتان"
    if 3 <= n <= 10:
        return f"{n} جنائز"
    return f"{n} جنازة"


_AR = re.compile(r"[\u0600-\u06FF]")


def _tokens(name: str) -> list[str]:
    """Normalized name parts: [first, father, grandfather, ..., family]."""
    n = re.sub(r"^\s*ط\s*/\s*", "", name)  # child prefix "ط /"
    n = re.sub(r"[أإآ]", "ا", n).replace("ة", "ه").replace("ى", "ي")
    n = re.sub(r"[\u064B-\u0652\u0640]", "", n)  # tashkeel, tatweel
    return [t for t in n.split() if t not in ("بن", "بنت", "ابن")]


def find_relatives(data: dict) -> list[str]:
    """Group probable relatives by shared lineage (heuristic):
    siblings share father..family, cousins share grandfather..family,
    a parent's first names appear as a child's father and grandfather."""
    people = []
    for prayer in data["prayers"]:
        for key, _ in _GROUP_TITLES:
            for name in prayer[key]:
                t = _tokens(name)
                if _AR.search(name) and len(t) >= 3:
                    people.append((name, t))

    lines: list[str] = []
    first = lambda nm: nm.replace("ط /", "").split()[0]

    # Siblings: same chain after the first name (needs father + at least one more part).
    siblings: dict[tuple, list[str]] = {}
    for name, t in people:
        siblings.setdefault(tuple(t[1:]), []).append(name)
    sib_groups = {k: v for k, v in siblings.items() if len(v) > 1}
    for k, names in sib_groups.items():
        lines.append(f"• إخوة (أبناء {' '.join(k)}): " + "، ".join(first(n) for n in names))

    # Cousins: same grandfather + family, different fathers.
    cousins: dict[tuple, dict[str, list[str]]] = {}
    for name, t in people:
        if len(t) >= 4:  # first, father, grandfather, family
            cousins.setdefault(tuple(t[2:]), {}).setdefault(t[1], []).append(name)
    for k, by_father in cousins.items():
        if len(by_father) > 1:
            names = [n for group in by_father.values() for n in group]
            lines.append(f"• أبناء عمومة (أحفاد {' '.join(k)}): " + "، ".join(names))

    # Parent and child: child's father+grandfather == parent's first+father, same family.
    for pname, pt in people:
        for cname, ct in people:
            if cname is pname or len(pt) < 3 or len(ct) < 4:
                continue
            if ct[-1] == pt[-1] and ct[1:3] == pt[0:2]:
                lines.append(f"• والد وولده: {pname} ← {cname}")
    return lines


def format_message(data: dict) -> str:
    e = html.escape
    lines = ["تمّت صلاة الجنازة عليهم اليوم", "", "🕊 <b>جنائز جامع الراجحي</b>"]
    if data["header"]:
        lines.append(e(data["header"]) + (f" · <b>{e(data['total'])}</b>" if data["total"] else ""))

    if not data["prayers"]:
        lines += ["", "لا توجد جنائز مسجّلة حتى الآن."]

    for prayer in data["prayers"]:
        total = sum(len(prayer[k]) for k, _ in _GROUP_TITLES)
        icon = _PRAYER_ICONS.get(prayer["name"], "🕌")
        lines += ["", "━━━━━━━━━━━━", f"{icon} <b>صلاة {e(prayer['name'])}</b> · {_count_label(total)}"]
        for key, title in _GROUP_TITLES:
            names = prayer[key]
            if not names:
                continue
            lines += ["", f"<b>{title} ({len(names)})</b>"]
            lines += [f"• {e(n)}" for n in names]

    relatives = find_relatives(data)
    if relatives:
        lines += ["", "━━━━━━━━━━━━", "👨‍👩‍👧 <b>قرابة محتملة</b>"]
        lines += [e(r) for r in relatives]

    if data["stats"]:
        lines += ["", "━━━━━━━━━━━━", "📊 <b>إحصائيات</b>"]
        lines += [f"• {e(k)}: <b>{e(v)}</b>" for k, v in data["stats"]]

    if data["updated"]:
        lines += ["", f"<i>{e(data['updated'])}</i>"]

    lines += ["", f'<a href="{JANAIZ_URL}">اذهب إلى الموقع ←</a>']
    return "\n".join(lines)


def split_message(text: str, limit: int = 4000) -> list[str]:
    """Telegram caps a message at 4096 chars; split on line boundaries."""
    chunks, current = [], ""
    for line in text.split("\n"):
        if len(current) + len(line) + 1 > limit and current:
            chunks.append(current)
            current = ""
        current = f"{current}\n{line}" if current else line
    if current:
        chunks.append(current)
    return chunks


def build_messages() -> list[str]:
    page = fetch_html()
    print(f"janaiz page: {len(page)} chars, header={'جنائز يوم' in page}, "
          f"rows={len(re.findall(r'<tr class=\"(?:menRow|womenRow|childrenRow)\"', page))}")
    return split_message(format_message(parse(page)))


FALLBACK = (
    "🕊 تعذّر جلب جنائز اليوم من موقع جامع الراجحي.\n\n"
    f'<a href="{JANAIZ_URL}">اذهب إلى الموقع ←</a>'
)
