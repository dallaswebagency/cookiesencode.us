#!/usr/bin/env python3
"""Render a branded in-article infographic (1600px wide, white, Cookies Encode footer) to WebP.
Usage: python3 tools/render_infographic.py <name> "<KICKER>" "<Title with <em>gold italic</em>>" "<source line>" <body.html>
body.html holds a <style> block plus the markup for the middle of the graphic.
Writes assets/img/blog/<name>.webp and prints its width and height (use them on the <img>)."""
import sys, pathlib
from playwright.sync_api import sync_playwright
from PIL import Image
R = pathlib.Path(__file__).resolve().parent.parent
name, kicker, title, source, bodyf = sys.argv[1:6]
F = (R/'assets/fonts').resolve().as_uri()
logo = (R/'favicon.svg').read_text().replace('<svg ', '<svg width="30" height="30" ', 1)
css = f"""@font-face{{font-family:G;src:url({F}/geist.woff2)}}@font-face{{font-family:S;src:url({F}/instrument-serif-italic.woff2)}}
*{{box-sizing:border-box}}body{{margin:0}}.c{{width:1600px;background:#fff;font-family:G;color:#10141F;padding:72px 80px 56px}}
.k{{font-size:20px;letter-spacing:.14em;text-transform:uppercase;color:#74603D;font-weight:500}}
h1{{font-size:56px;line-height:1.08;margin:14px 0 46px;font-weight:600;letter-spacing:-1px;max-width:1240px}}
h1 em{{font-family:S;font-weight:400;color:#9a8357;font-size:62px}}
.ft{{display:flex;justify-content:space-between;align-items:center;margin-top:44px;padding-top:22px;border-top:2px solid #E7E9EC;font-size:19px;color:#5A6072}}
.br{{display:flex;align-items:center;gap:12px;font-weight:600;color:#10141F;font-size:22px}}"""
html = f'<style>{css}</style><div class="c"><div class="k">{kicker}</div><h1>{title}</h1>{pathlib.Path(bodyf).read_text()}<div class="ft"><span>{source}</span><span class="br">{logo}Cookies Encode</span></div></div>'
tmp = R/'_ig.html'; tmp.write_text(html); png = R/f'_{name}.png'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width':1600,'height':900}); pg.goto(tmp.as_uri()); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(400)
    pg.locator('.c').screenshot(path=str(png)); b.close()
im = Image.open(png).convert('RGB'); im.save(R/f'assets/img/blog/{name}.webp', 'WEBP', quality=88)
tmp.unlink(); png.unlink(); print(name, im.size[0], im.size[1])
