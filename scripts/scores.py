"""Keeps the Jones Bowl site's scores current.

Every run: if an NFL game is on (or about to start), read this week's lineups and points from Yahoo's
public league data every few minutes and put them on the "live" branch as live.json, which the site reads.
When Yahoo marks the week final: add it to data.json and box/<year>.json, then set up the next week.
"""
import json, os, re, subprocess, sys, time, urllib.request
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

LEAGUE = "674346"
SEASON = "XVIII"
API = "https://pub-api-ro.fantasysports.yahoo.com/fantasy/v2/"
ET = ZoneInfo("America/New_York")
NFL = {1: "Atl", 2: "Buf", 3: "Chi", 4: "Cin", 5: "Cle", 6: "Dal", 7: "Den", 8: "Det", 9: "GB", 10: "Ten", 11: "Ind", 12: "KC", 13: "LV", 14: "LAR", 15: "Mia", 16: "Min", 17: "NE", 18: "NO", 19: "NYG", 20: "NYJ", 21: "Phi", 22: "Ari", 23: "Pit", 24: "LAC", 25: "SF", 26: "Sea", 27: "TB", 28: "Was", 29: "Car", 30: "Jax", 33: "Bal", 34: "Hou"}
STARTS = ["QB", "WR", "RB", "TE", "W/R/T", "K", "DEF"]
norm = lambda s: s.replace("\u2019", "'").strip().lower()


def get(url):
    for k in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Jones Bowl league site)", "Accept": "*/*"})
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.read().decode("utf-8", "replace")
        except Exception as e:
            err = e
            time.sleep(5 * (k + 1))
    raise err


def api(path):
    return json.loads(get(API + path + "?format=json_f"))["fantasy_content"]


def scoring():
    """stat id -> (name, points each)"""
    s = api("league/nfl.l.%s/settings" % LEAGUE)["league"]["settings"]
    worth = {str(x["stat"]["stat_id"]): float(x["stat"]["value"]) for x in s["stat_modifiers"]["stats"]}
    return {str(x["stat"]["stat_id"]): (x["stat"]["display_name"], worth[str(x["stat"]["stat_id"])]) for x in s["stat_categories"]["stats"] if str(x["stat"]["stat_id"]) in worth}


def num(f, i):
    try:
        return int(f[i])
    except (IndexError, ValueError):
        return 0


def has_ball(g, team):
    """this team has the ball right now"""
    return bool(g) and g["state"] == "P" and g["ball"] == team and not (g["clock"] in ("0:00", "") and g["per"] in ("2", "4"))


def red_zone(g, team):
    """this team has the ball inside the other team's 20 right now"""
    return has_ball(g, team) and 0 < g["yds"] <= 20


def games():
    """NFL team id -> its game this week"""
    out = {}
    for l in get("https://relay-stream.sports.yahoo.com/nfl/games.txt").splitlines():
        f = l.split("|")
        if f[0] != "g":
            continue
        g = {"away": int(f[2]), "home": int(f[3]), "state": f[4], "per": f[6], "clock": f[7], "as": int(f[8] or 0), "hs": int(f[9] or 0), "start": int(f[10]), "yds": num(f, 13), "ball": num(f, 14)}      # yds: yards from the end zone the team with the ball is going for; ball: that team's number
        out[g["away"]] = out[g["home"]] = g
    return out


def describe(g, team):
    if not g:
        return ""
    home = g["home"] == team
    opp = ("vs " if home else "@ ") + NFL.get(g["away"] if home else g["home"], "")
    mine, theirs = (g["hs"], g["as"]) if home else (g["as"], g["hs"])
    if g["state"] == "S":
        t = datetime.fromtimestamp(g["start"], ET)
        return t.strftime("%a ") + t.strftime("%I:%M %p").lstrip("0").lower() + " " + opp
    if g["state"] == "F":
        return "Final %s %d-%d %s" % ("W" if mine > theirs else "L" if mine < theirs else "T", mine, theirs, opp)
    per = {"1": "1st", "2": "2nd", "3": "3rd", "4": "4th"}.get(g["per"], "OT")
    when = "Halftime" if per == "2nd" and g["clock"] in ("0:00", "") else ("%s %s" % (per, g["clock"])).strip()
    return "%s, %d-%d %s" % (when, mine, theirs, opp)


def statline(stats, rules):
    row = []
    for x in stats:
        i, v = str(x["stat"]["stat_id"]), x["stat"]["value"]
        try:
            v = float(v)
        except (TypeError, ValueError):
            continue
        if not v or i not in rules or i in ("8", "78", "31"):
            continue
        name, worth = rules[i]
        row.append((-abs(v * worth), name if name.startswith("Pts Allow") else "%s %s" % (("%g" % v), name)))
    return ", ".join(t for _, t in sorted(row, key=lambda r: r[0]))


def lineup(team_id, week, rules, gs, proj, old=None):
    """(starters by slot, bench).  old: name -> last known row, used once a week is over"""
    t = api("team/nfl.l.%s.t.%s/roster;week=%d/players/stats;type=week;week=%d" % (LEAGUE, team_id, week, week))["team"]
    start, bench = [], []
    for p in t["roster"]["players"]:
        p = p["player"]
        slot = p["selected_position"]["position"]
        nfl = int(re.sub(r"\D", "", p["editorial_team_key"].split(".")[-1]) or 0)
        g = gs.get(nfl)
        name = p["name"]["full"]
        pts = float(p.get("player_points", {}).get("total") or 0)
        row = [name, "%s \u00b7 %s" % (p["editorial_team_abbr"], p["display_position"]), pts, proj.get(str(p["player_id"])), statline(p.get("player_stats", {}).get("stats", []), rules), describe(g, nfl), p.get("status") or "", p.get("uniform_number") or ""]
        if old is not None:
            was = old.get(name)
            row[3], row[5] = (was[3], was[5]) if was else (None, "")
            if was and was[2] is None and not pts:
                row[2] = None
        elif not g or g["state"] == "S":
            row[2] = None
        if old is None and has_ball(g, nfl) and p["display_position"] != "DEF" and row[6] not in ("O", "IR", "NA", "SUSP"):
            row += [1 if red_zone(g, nfl) else 0, 1]      # 1: his name glows red (red zone); then 1: a football by his game line (his team has the ball)
        (bench if slot in ("BN", "IR", "IR+", "NA") else start).append([slot, row])
    start.sort(key=lambda r: STARTS.index(r[0]) if r[0] in STARTS else 99)
    return start, [r[1] for r in bench], t["name"]


def sum_pts(rows):
    return round(sum((r[1][2] or 0) for r in rows if r[1]), 2)


def box(a, b, total_a, total_b):
    """pair two lineups up slot by slot; a hand-made change to Yahoo's total gets its own line"""
    (sa, ba, na), (sb, bb, nb) = a, b
    rows = []
    for slot in STARTS + sorted({r[0] for r in sa + sb} - set(STARTS)):
        x, y = [r[1] for r in sa if r[0] == slot], [r[1] for r in sb if r[0] == slot]
        for i in range(max(len(x), len(y))):
            rows.append([slot, x[i] if i < len(x) else None, y[i] if i < len(y) else None])
    da, db = round(total_a - sum_pts(sa), 2), round(total_b - sum_pts(sb), 2)
    if abs(da) > .05 or abs(db) > .05:
        rows.append(["ADJ", ["Adjustment", "", da, None, "", "", ""] if abs(da) > .05 else None, ["Adjustment", "", db, None, "", "", ""] if abs(db) > .05 else None])
    return rows, ba, bb


def board(week):
    s = api("league/nfl.l.%s/scoreboard;week=%d" % (LEAGUE, week))["league"]
    out = []
    for m in s["scoreboard"]["matchups"]:
        m = m["matchup"]
        out.append({"done": m["status"] == "postevent", "from": m["week_start"], "to": m["week_end"], "t": [(str(x["team"]["team_id"]), x["team"]["name"], float(x["team"]["team_points"]["total"] or 0)) for x in m["teams"]]})
    return out


def load(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def save(p, o):
    with open(p, "w", encoding="utf-8") as f:
        json.dump(o, f, ensure_ascii=False, separators=(",", ":"))


def sh(*a, **k):
    return subprocess.run(a, check=True, capture_output=True, text=True, **k).stdout.strip()


def site_name(teams, name):
    return next((t for t in teams if norm(t) == norm(name)), None)


def push_main(msg):
    """save the site's data, then ask GitHub to rebuild the site: it doesn't do that by itself for changes made by a job"""
    sh("git", "add", "data.json", "live.json", "box")
    if not sh("git", "status", "--porcelain", "--untracked-files=no"):
        return
    sh("git", "commit", "-m", msg)
    for k in range(4):
        try:
            sh("git", "push", "origin", "HEAD:main")
            break
        except subprocess.CalledProcessError:
            if k == 3:
                raise
            time.sleep(5)
            sh("git", "pull", "--rebase", "origin", "main")      # something else was saved in the meantime
    for k in range(4):
        try:
            sh("gh", "api", "-X", "POST", "repos/%s/pages/builds" % os.environ["GITHUB_REPOSITORY"])
            print("site rebuild requested")
            return
        except (subprocess.CalledProcessError, KeyError, FileNotFoundError) as e:
            print("rebuild request failed", getattr(e, "stderr", e))
            time.sleep(10)


def all_teams():
    """(Yahoo's team number, current name) for the whole league"""
    return [(str(x["team"]["team_id"]), x["team"]["name"]) for x in api("league/nfl.l.%s/standings" % LEAGUE)["league"]["standings"]["teams"]]


def sync_names(D, pairs):
    """Teams are known by Yahoo's team number, which never changes. If one has a new name, use it everywhere this season."""
    S = D["seasons"][SEASON]
    T = S["teams"]
    if "ids" not in S:
        ids = {i: site_name(T, n) for i, n in pairs}
        if len(ids) != len(T) or None in ids.values() or len(set(ids.values())) != len(T):
            print("team numbers not saved: names don't line up", ids)
            return False
        S["ids"] = {i: T.index(n) for i, n in ids.items()}
        return True
    new = {T[S["ids"][i]]: n.strip() for i, n in pairs if i in S["ids"] and norm(n) != norm(T[S["ids"][i]])}
    after = [new.get(t, t) for t in T]
    if not new or len(set(after)) != len(T) or not all(after):
        return False
    print("renamed:", new)
    r = lambda t: new.get(t, t)
    S["teams"] = after
    S["mgr"] = {r(k): v for k, v in S["mgr"].items()}
    S["standings"] = [[r(x[0])] + x[1:] for x in S["standings"]]
    S.pop("pa", None)
    for g in D.get("live", {}).get("games", []):
        g[0], g[4] = r(g[0]), r(g[4])
    return True


def team_of(S, t):
    """site name of a matchup side from board()"""
    return S["teams"][S["ids"][t[0]]] if t[0] in S.get("ids", {}) else site_name(S["teams"], t[1])


def top_players(D, week, filed):
    """keep the list of the best single-player games current (starters only, like the rest of the list): [season, week, team, player, position, points, NFL team, number]"""
    top = [x for x in D.get("topPlayers", []) if not (x[0] == SEASON and x[1] == week)]
    for i, j, rows, _, _ in filed:
        for r in rows:
            for t, p in ((i, r[1]), (j, r[2])):
                if p and p[2] and r[0] != "ADJ":
                    top.append([SEASON, week, t, p[0], p[1].split(" \u00b7 ")[-1], p[2]] + ([p[1].split(" ")[0].upper(), p[7]] if len(p) > 7 and p[7] != "" else []))
    D["topPlayers"] = sorted(top, key=lambda x: -x[5])[:40]


def duos(D):
    """best manager + NFL player pairs, starters only: [manager, player, points, starts, first year, last year, NFL team he scored most for, number, points in each season from first to last]"""
    Q = {}
    active = set(list(D["seasons"].values())[-1]["mgr"].values())
    for S in D["seasons"].values():
        y, B = S["year"], load("box/%d.json" % S["year"])
        try:
            N = load("nums/%d.json" % y)
        except OSError:
            N = {}
        for w, gs in B.items():
            for b in gs:
                for k in (1, 2):
                    for r in b[2]:
                        p = r[k]
                        if not p or p[2] is None or r[0] in ("DEF", "ADJ") or p[0].startswith("Adjust"):
                            continue
                        n = N.get("%s@%d" % (p[0], b[k - 1])) or N.get(p[0]) or []
                        n = [q for q in n if q[0] <= int(w)][-1:] or n[:1]
                        club = tuple(n[0][1:]) if n else (p[1].split(" ")[0].upper(), p[7]) if len(p) > 7 and p[7] != "" else None
                        m = S["mgr"].get(S["teams"][b[k - 1]])
                        if m not in active:
                            continue
                        d = Q.setdefault((m, p[0]), [0, 0, y, y, {}, {}])
                        d[0] += p[2]
                        d[1] += 1
                        d[3] = y
                        d[5][y] = d[5].get(y, 0) + p[2]
                        if club:
                            d[4][club] = d[4].get(club, 0) + p[2]
    row = lambda d: [round(d[0], 2), d[1], d[2], d[3]] + list(max(d[4], key=d[4].get) if d[4] else ("", "")) + [[round(d[5].get(y, 0), 2) for y in range(d[2], d[3] + 1)]]
    top = lambda T: sorted(T.items(), key=lambda x: -x[1][0])[:12]
    D["duos"] = [list(k) + row(d) for k, d in top(Q)]


def update(D, rules, dry=False):
    """One pass over this week.  Returns (live.json contents, week is over)"""
    L, S = D["live"], D["seasons"][SEASON]
    week = L["week"]
    gs = games()
    red = json.loads(get("https://pub-api.fantasysports.yahoo.com/fantasy/v3/redzone/nfl?league_id=%s&format=json" % LEAGUE))["service"]["leagues"][LEAGUE]
    proj = {str(p["id"]): float(p.get("projectedPoints") or 0) for t in red["teams"].values() for p in t["players"]} if red["weekInfo"]["week"] == week else {}
    out, done = [], True
    now_on = board(week)
    if sync_names(D, [(t[0], t[1]) for m in now_on for t in m["t"]]) and not dry:
        save("data.json", D)
        push_main("Team name change")
    for m in now_on:
        names = [team_of(S, t) for t in m["t"]]
        if not any({g[0], g[4]} == set(names) for g in L["games"]):
            continue
        done = done and m["done"]
        two = [lineup(t[0], week, rules, gs, proj) for t in m["t"]]
        rows, ba, bb = box(two[0], two[1], m["t"][0][2], m["t"][1][2])
        out.append([names[0], names[1], rows, ba, bb])
        time.sleep(.5)
    if len(out) != len(L["games"]):
        raise SystemExit("matched %d of %d games; leaving the site as it is" % (len(out), len(L["games"])))
    now = datetime.now(ET)
    return {"week": week, "asOf": now.strftime("%b ") + str(now.day) + ", " + now.strftime("%I:%M %p").lstrip("0"), "teams": S["teams"], "box": out}, done, gs


def close_week(D, live, rules):
    """Yahoo says the week is final: file it, then line up the next one (or crown the champion)"""
    L, S = D["live"], D["seasons"][SEASON]
    week, T = L["week"], S["teams"]
    last = {b[0] + "|" + b[1]: b for b in live["box"]}
    played, filed = [], []
    for m in board(week):
        names = [team_of(S, t) for t in m["t"]]
        b = last.get("|".join(names))
        if not b:
            continue
        side = lambda k: {r[k][0]: r[k] for r in b[2] if r[k]} | {p[0]: p for p in b[2 + k]}
        two = [lineup(t[0], week, rules, {}, {}, side(k + 1)) for k, t in enumerate(m["t"])]
        rows, ba, bb = box(two[0], two[1], m["t"][0][2], m["t"][1][2])
        i, j = T.index(names[0]), T.index(names[1])
        filed.append([i, j, rows, ba, bb])
        played.append([i, j, m["t"][0][2], m["t"][1][2]])
    label = {frozenset((g[0], g[4])): g[8] for g in L["games"]}
    order = ["Final", "Semifinal", "Third place", "Consolation"]
    key = lambda g: order.index(label.get(frozenset((T[g[0]], T[g[1]])), "Consolation"))
    played.sort(key=key)
    filed.sort(key=key)
    win = lambda g: (g[0], g[1]) if g[2] >= g[3] else (g[1], g[0])
    by = {}
    for g in played:
        by.setdefault(label[frozenset((T[g[0]], T[g[1]]))], []).append(g)
    if "Final" in by:
        S["podium"] = [T[win(by["Final"][0])[0]], T[win(by["Final"][0])[1]], T[win(by["Third place"][0])[0]]]
        S.pop("inProgress", None)
        rank = {team_of(S, (str(x["team"]["team_id"]), x["team"]["name"])): int(x["team"]["team_standings"]["rank"] or 99) for x in api("league/nfl.l.%s/standings" % LEAGUE)["league"]["standings"]["teams"]}
        S["standings"].sort(key=lambda r: rank.get(r[0], 99))
    else:
        nxt = [[team_of(S, t) for t in m["t"]] + [m["from"], m["to"]] for m in board(week + 1)]
        tops = {T[win(g)[0]] for g in by["Semifinal"]}
        lows = {T[win(g)[1]] for g in by["Semifinal"]}
        if not any(set(n[:2]) == tops for n in nxt):
            print("next week's matchups aren't set yet")
            return False
        rec = {r[0]: "%d-%d" % (r[1], r[2]) + ("-%d" % r[4] if len(r) > 4 and r[4] else "") for r in S["standings"]}
        a, b = [datetime.strptime(x, "%Y-%m-%d") for x in nxt[0][2:4]]
        games_ = [[n[0], rec[n[0]], 0, 0, n[1], rec[n[1]], 0, 0, "Final" if set(n[:2]) == tops else "Third place" if set(n[:2]) == lows else "Consolation"] for n in nxt if n[0] and n[1]]
        games_.sort(key=lambda g: order.index(g[8]))
        D["live"] = {"week": week + 1, "title": "Playoffs", "dates": a.strftime("%b ") + str(a.day) + "\u2013" + ("" if a.month == b.month else b.strftime("%b ")) + str(b.day), "asOf": live["asOf"], "games": games_}
    S.pop("pa", None)
    S["weeks"] = S["weeks"][:week - 1] + [played]
    p = "box/%d.json" % S["year"]
    B = load(p)
    B[str(week)] = filed
    save(p, B)
    top_players(D, week, filed)
    duos(D)
    save("data.json", D)
    return True


def publish(live):
    """live.json sits alone on its own branch, so updating it doesn't rebuild the site"""
    save("/tmp/live.json", live)
    blob = sh("git", "hash-object", "-w", "/tmp/live.json")
    tree = sh("git", "mktree", input="".join("100644 blob %s\t%s\n" % (blob, n) for n in ["live.json"] + ["l%d.json" % i for i in range(12)]))   # GitHub caches each file for 5 minutes; the site reads a different copy every 30 seconds
    commit = sh("git", "commit-tree", tree, "-m", "Scores " + live["asOf"])
    sh("git", "push", "-f", "origin", commit + ":refs/heads/live")


def quiet_for():
    """hours since the scores were last read"""
    try:
        sh("git", "fetch", "-q", "--depth", "1", "origin", "live")
        return (time.time() - int(sh("git", "log", "-1", "--format=%ct", "FETCH_HEAD"))) / 3600
    except (subprocess.CalledProcessError, ValueError):
        return 99


def main():
    force = "--now" in sys.argv      # started by hand or by the previous run: read the scores even if nothing looks to be on
    stop = time.time() + 54 * 60
    rules = None
    was_on = False
    while True:
        D = load("data.json")
        if not D["seasons"][SEASON].get("inProgress"):
            print("season is over")
            return
        gs = games()
        now = time.time()
        on = [g for g in gs.values() if g["state"] not in ("S", "F") or (g["state"] == "S" and -7200 < g["start"] - now < 1200)]
        nxt = min((g["start"] - now for g in gs.values() if g["state"] == "S" and g["start"] > now), default=1e9)
        wait = nxt < 6 * 3600      # a kickoff is coming up today: stay on until then, because GitHub often starts this job an hour or more late
        check = force or was_on or quiet_for() > 2.5      # quiet times: a look every few hours for lineup changes and finals, whenever GitHub starts this
        if not on and not check:
            if not wait:
                print("no games on")
                return
            if time.time() > stop:
                open("/tmp/more", "w").close()
                return
            print("next kickoff in %d min" % (nxt / 60))
            time.sleep(min(300, max(30, nxt - 1190)))
            continue
        if rules is None:
            rules = scoring()
            if sync_names(D, all_teams()):
                save("data.json", D)
                push_main("Team names checked")
        live, done, gs = update(D, rules)
        for b in live["box"]:
            print(b[0], round(sum((r[1][2] or 0) for r in b[2] if r[1]), 2), "-", round(sum((r[2][2] or 0) for r in b[2] if r[2]), 2), b[1])
        publish(live)
        if done and close_week(D, live, rules):
            save("live.json", live)
            push_main("Week %d is final" % live["week"])
            print("week filed")
            return
        force = False
        was_on = bool(on)      # one more look right after the last whistle
        if not on and not wait:
            return
        if time.time() > stop:
            open("/tmp/more", "w").close()      # games still going: the workflow starts a fresh run to carry on
            return
        time.sleep(60 if on else min(300, max(30, nxt - 1190)))


if __name__ == "__main__":
    main()
