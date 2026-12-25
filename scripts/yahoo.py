"""Reads one Jones Bowl matchup page from Yahoo (public, this season only)."""
import re, time, urllib.request
from bs4 import BeautifulSoup

LEAGUE = 674346
UA = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15", "Accept-Language": "en-US,en;q=0.9"}

def get(path):
    req = urllib.request.Request("https://football.fantasysports.yahoo.com" + path, headers=UA)
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.read().decode("utf-8", "replace")

def text(el):
    return re.sub(r"\s+", " ", el.get_text()).strip()

def num(s):
    s = s.replace(",", "")
    return float(s) if re.fullmatch(r"-?\d*\.?\d+", s) else None

def player(cell):
    n = cell.select_one(".ysf-player-name")
    if not n:
        return None
    a = n.select_one("a.name") or n.find("a")
    name = text(a) if a else text(n)
    if name in ("", "(Empty)"):
        return None
    pos = next((t for t in (text(s) for s in n.find_all("span")) if re.fullmatch(r"[A-Za-z]{2,4} - [A-Z/,]+", t)), "")
    g = cell.select_one(".ysf-game-status")
    game = re.sub("[\ue000-\uf8ff]", "", text(g)).strip() if g else ""
    inj = n.select_one("[class*=injury], abbr")
    return [name, pos.replace(" - ", " · "), game, text(inj) if inj else ""]

def table(soup, n):
    """[slot, left player, right player] rows plus the two totals"""
    rows, total = [], (None, None)
    t = soup.select_one("#statTable%d" % n)
    for tr in (t.find_all("tr") if t else [])[1:]:
        c = [td for td in tr.find_all("td", recursive=False) if not re.search("Hidden", " ".join(td.get("class", [])))]
        if len(c) != 9:
            continue
        slot = text(c[4])
        if slot == "TOTAL":
            total = (num(text(c[3])), num(text(c[5])))
            continue
        def side(st, pl, pr, pt):
            p = player(c[pl])
            return p and [p[0], p[1], num(text(c[pt])), num(text(c[pr])), text(c[st]), p[2], p[3]]
        rows.append([slot, side(0, 1, 2, 3), side(8, 7, 6, 5)])
    return rows, total

def matchup(week, a, b=None):
    soup = BeautifulSoup(get("/f1/%d/matchup?week=%d&mid1=%d%s" % (LEAGUE, week, a, "&mid2=%d" % b if b else "")), "html.parser")
    teams = []
    for l in soup.find_all("a", href=re.compile(r"/f1/\d+/\d+$")):
        k = (int(l["href"].split("/")[-1]), text(l))
        if k[1] and k[1] != "My Team" and k[0] not in [t[0] for t in teams]:
            teams.append(k)
    starters, total = table(soup, 1)
    bench, _ = table(soup, 2)
    return {"teams": teams[:2], "starters": starters, "bench": bench, "total": total}

if __name__ == "__main__":
    m = matchup(15, 5, 6)
    print("week 15:", m["teams"], m["total"], len(m["starters"]), len(m["bench"]), m["starters"][:1])
    time.sleep(2)
    m = matchup(16, 2, 5)
    print("week 16:", m["teams"], m["total"], [(r[0], r[1] and r[1][0], r[1] and r[1][2], r[1] and r[1][5]) for r in m["starters"]][:4])
    h = get("/f1/%d" % LEAGUE)
    print(sorted(set(re.findall(r"matchup\?week=\d+&(?:amp;)?mid1=\d+&(?:amp;)?mid2=\d+", h))))
