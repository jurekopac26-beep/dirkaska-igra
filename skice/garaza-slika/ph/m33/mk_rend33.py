# Naredi ph/m33/rend33.mjs iz ph/m28/rend28.mjs: izbira kopije igre (opt.game) in kavelj "post" pred posnetkom.
import os
W = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
s = open(W + '/ph/m28/rend28.mjs', encoding='utf-8').read()
def rep(old, new, n=1):
    global s
    c = s.count(old)
    assert c == n, (c, old[:120])
    s = s.replace(old, new)
rep("'/game_k28/garaza.html?'", "'/' + (opt.game || 'game_k33') + '/garaza.html?'")
rep("  await shot('mon');",
    "  if (opt.post) { const src = opt.post.startsWith('@') ? fs.readFileSync(path.resolve(W, opt.post.slice(1)), 'utf8') : opt.post;      // (M33: stanje po kliku ipd.)\n"
    "    info.post = await pg.evaluate(new Function('a', 'return (' + src + ')(a)'), opt.postArg == null ? null : opt.postArg); await pg.evaluate(() => __draw(3)); lap('post ' + JSON.stringify(info.post).slice(0, 300)); }\n"
    "  await shot('mon');")
open(W + '/ph/m33/rend33.mjs', 'w', encoding='utf-8').write(s)
print('ok', len(s.splitlines()))
