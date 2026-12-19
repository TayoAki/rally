"""Browser-tests built games and makes thumbnails.
usage: python3 tools/check.py [--thumbs] [--sheet NAME] slug ...   (no slugs = everything in dist/)"""
import asyncio, functools, http.server, json, os, random, sys, threading
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(HERE, "dist")
SHOTS = "/home/claude/shots/studio"
os.makedirs(SHOTS, exist_ok=True); os.makedirs(os.path.join(HERE, "thumbs"), exist_ok=True)
args = sys.argv[1:]
THUMBS = "--thumbs" in args
sheet = None
if "--sheet" in args:
    sheet = args[args.index("--sheet") + 1]; args.remove("--sheet"); args.remove(sheet)
slugs = [a for a in args if not a.startswith("--")] or sorted(os.listdir(DIST))

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=DIST))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{srv.server_address[1]}"

STUB = """window.__calls=[];window.Rally={gameplayStart(){__calls.push(['start'])},gameplayStop(){__calls.push(['stop'])},
roundEnd(s){__calls.push(['round',s])},save(k,v){try{localStorage.setItem('t:'+k,JSON.stringify(v))}catch(e){}},
load(k,d){try{var v=localStorage.getItem('t:'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
rewardedAd(){__calls.push(['reward']);return Promise.resolve(true)},onPause(){},onResume(){}};"""
KEYS = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " ", "w", "a", "s", "d", "Enter", "1", "2", "3", "e", "t", "r"]

async def test(b, slug):
    ctx = await b.new_context(viewport={"width": 960, "height": 720})
    await ctx.add_init_script(STUB)
    pg = await ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append("uncaught: " + str(e)[:300]))
    pg.on("console", lambda m: m.type == "error" and "Failed to load resource" not in m.text and errs.append(m.text[:200]))
    pg.on("response", lambda r: r.status >= 400 and "favicon" not in r.url and errs.append(f"{r.status} {r.url}"))
    await pg.goto(f"{BASE}/{slug}/"); await pg.wait_for_timeout(700)
    await pg.screenshot(path=f"{SHOTS}/{slug}-title.jpg", type="jpeg", quality=60)
    await pg.keyboard.press("Enter"); await pg.wait_for_timeout(300)
    state = await pg.evaluate("K.state")
    if state != "play":
        await pg.mouse.click(480, 360 + 40); await pg.wait_for_timeout(300)
    started = await pg.evaluate("K.state")
    random.seed(slug)
    for i in range(70):
        r = random.random()
        x, y = random.randint(140, 820), random.randint(60, 680)
        if r < 0.45:
            await pg.mouse.click(x, y)
        elif r < 0.7:
            await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + random.randint(-200, 200), y + random.randint(-200, 200), steps=4); await pg.mouse.up()
        else:
            await pg.keyboard.press(random.choice(KEYS))
        await pg.wait_for_timeout(60)
        if i == 35: await pg.screenshot(path=f"{SHOTS}/{slug}-play.jpg", type="jpeg", quality=60)
    st = await pg.evaluate("K.state")
    if st == "play":
        await pg.evaluate("K.over(57)")
        await pg.wait_for_timeout(200)
    if await pg.evaluate("K.state") == "continue":
        await pg.keyboard.press("Escape"); await pg.wait_for_timeout(200)
    await pg.wait_for_timeout(300)
    await pg.screenshot(path=f"{SHOTS}/{slug}-over.jpg", type="jpeg", quality=60)
    calls = await pg.evaluate("__calls")
    rounds = [c[1] for c in calls if c[0] == "round"]
    # replay to make sure a second round starts cleanly
    await pg.keyboard.press("Enter"); await pg.wait_for_timeout(400)
    again = await pg.evaluate("K.state")
    for _ in range(15):
        await pg.mouse.click(random.randint(200, 760), random.randint(100, 650)); await pg.wait_for_timeout(40)
    await ctx.close()
    ok = not errs and started == "play" and rounds and again in ("play", "over", "continue")
    return ok, {"started": started, "rounds": rounds, "replay": again, "errors": errs[:4]}

async def thumb(b, slug):
    ctx = await b.new_context(viewport={"width": 768, "height": 576})
    pg = await ctx.new_page()
    await pg.goto(f"{BASE}/{slug}/?thumb"); await pg.wait_for_timeout(1200)
    await pg.screenshot(path=os.path.join(HERE, "thumbs", f"{slug}.jpg"), type="jpeg", quality=82)
    await ctx.close()

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome")
        bad = 0
        for s in slugs:
            if THUMBS:
                await thumb(b, s); continue
            ok, info = await test(b, s)
            if not ok: bad += 1
            print(("PASS " if ok else "FAIL ") + s, json.dumps(info) if not ok else f"rounds={info['rounds']}")
        await b.close()
        if not THUMBS: print(f"{len(slugs) - bad}/{len(slugs)} passed")
    if sheet and not THUMBS:
        from PIL import Image
        ims = [Image.open(f"{SHOTS}/{s}-play.jpg") for s in slugs if os.path.exists(f"{SHOTS}/{s}-play.jpg")]
        cols = 4; w, h = 480, 360
        out = Image.new("RGB", (cols * w, ((len(ims) + cols - 1) // cols) * h), "black")
        for i, im in enumerate(ims): out.paste(im.resize((w, h)), ((i % cols) * w, (i // cols) * h))
        out.save(f"{SHOTS}/sheet-{sheet}.jpg", quality=70)
        print("sheet:", f"{SHOTS}/sheet-{sheet}.jpg")

asyncio.run(main())
