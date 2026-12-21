#!/usr/bin/env python3
"""Render a 1200x630 branded blog cover.
Usage: python3 tools/blog_cover.py <slug> "<white headline part>" "<gold italic part>" "<Blog · Category>"
Writes assets/img/blog/<slug>.png. Needs playwright + google-chrome."""
import sys, random, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent
slug, a, e, cat = sys.argv[1:5]
F = (R/'assets/fonts').resolve().as_uri()
logo = (R/'favicon.svg').read_text().replace('#10141F','#D9C9A3').replace('#C4AD80','#F4F2EE').replace('<svg ','<svg width="68" height="68" ',1)
rnd = random.Random(sum(map(ord, slug))); tones = ['#1d212b','#2f3138','#45444a','#5d5952','#7b7364','#9a8e76','#bba98a']
bits = '<svg width="304" height="424" style="position:absolute;right:58px;top:90px">' + ''.join(f'<rect x="{c*39}" y="{r*39}" width="32" height="32" fill="{rnd.choice(tones)}"/>' for r in range(11) for c in range(8) if rnd.random() < .85) + '</svg>'
css = f"""@font-face{{font-family:G;src:url({F}/geist.woff2)}}@font-face{{font-family:S;src:url({F}/instrument-serif-italic.woff2)}}
body{{margin:0}}.c{{width:1200px;height:630px;background:#10141F;position:relative;overflow:hidden;font-family:G}}
.lg{{position:absolute;left:80px;top:68px;display:flex;align-items:center;gap:18px;color:#F4F2EE;font-size:31px;font-weight:500}}
h1{{position:absolute;left:80px;top:196px;width:690px;margin:0;color:#F4F2EE;font-size:62px;line-height:1.1;font-weight:600;letter-spacing:-1.2px}}
h1 em{{font-family:S;font-weight:400;color:#D9C9A3;font-size:68px;letter-spacing:0}}
.ft{{position:absolute;left:80px;bottom:76px;color:#F4F2EE;font-size:23px;font-weight:600}}.ft em{{font-family:S;font-weight:400;color:#D9C9A3;font-size:26px;margin-left:10px}}"""
html = f'<style>{css}</style><div class="c"><div class="lg">{logo}Cookies Encode</div><h1>{a}<em> {e}</em></h1><div class="ft">{cat}<em>Formerly Dallas Web Agency</em></div>{bits}</div>'
tmp = R/'_cover.html'; tmp.write_text(html)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width':1200,'height':630}); pg.goto(tmp.as_uri()); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(400)
    pg.screenshot(path=str(R/f'assets/img/blog/{slug}.png'), clip={'x':0,'y':0,'width':1200,'height':630}); b.close()
tmp.unlink(); print('cover', slug)
