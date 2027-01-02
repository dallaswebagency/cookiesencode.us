#!/usr/bin/env python3
"""Cookies Encode static site builder.

Each page lives in src/pages/<path>.html and starts with a meta comment:

    <!--meta {"title": "...", "description": "...", "path": "pricing/", "nav": "pricing"} -->

The builder wraps the page in the shared <head>, logo sprite, header and
footer, fixes relative links with {{base}}, renders {{bitfield:seed:cols:rows}}
patterns, and writes <path>index.html at the repo root (GitHub Pages ready).

Run:  python3 build.py
"""
import json, random, re
from pathlib import Path

ROOT = Path(__file__).parent
SRC = ROOT / "src"
SITE = "https://cookiesencode.us/"
import hashlib as _h, glob as _g
VER = _h.md5(b"".join(open(f,"rb").read() for f in sorted(_g.glob("assets/css/*.css")+_g.glob("assets/js/*.js")))).hexdigest()[:8]
NAV_KEYS = ["home", "services", "pricing", "hire", "agencies", "company", "contact"]

HEAD = """<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{description}">
  <link rel="canonical" href="{url}">
  <meta name="theme-color" content="#10141F">
  <meta property="og:type" content="{ogtype}">
  <meta property="og:site_name" content="Cookies Encode">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{description}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{site}{ogimg}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:locale" content="en_US">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{title}">
  <meta name="twitter:description" content="{description}">
  <meta name="twitter:image" content="{site}{ogimg}">{extra}{robots}
  <link rel="icon" type="image/svg+xml" href="{base}favicon.svg">
  <link rel="preload" href="{base}assets/fonts/geist.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="{base}assets/css/main.css?v={ver}">
  <script>
  window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}
  gtag('consent','default',{{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500,region:['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IE','IT','LV','LI','LT','LU','MT','NL','NO','PL','PT','RO','SK','SI','ES','SE','GB','CH']}});
  gtag('consent','default',{{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'}});
  try{{if(localStorage.getItem('ce_consent')==='granted')gtag('consent','update',{{analytics_storage:'granted'}});}}catch(e){{}}
  gtag('js',new Date());gtag('config','G-3HPVRH7L59');
  </script>
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-3HPVRH7L59"></script>
  <script type="application/ld+json">{schema}</script>
</head>
<body>
"""

ORG = {
    "@type": "Organization",
    "@id": SITE + "#organization",
    "name": "Cookies Encode",
    "url": SITE,
    "slogan": "Growth, encoded.",
    "description": "Cookies Encode is a monthly AI and custom software team for businesses, startups and agencies.",
    "founder": [{"@type": "Person", "name": "Nakul Chandra", "jobTitle": "Founder", "sameAs": ["https://www.linkedin.com/in/nakulchandra/"]}, {"@type": "Person", "name": "Karen Fennell", "jobTitle": "Co-founder & Chief Strategist", "sameAs": ["https://www.linkedin.com/in/karenfennellweb/"]}],
    "areaServed": ["North America", "Europe", "Australia"],
    "logo": {"@type": "ImageObject", "url": SITE + "assets/img/logo-512.png", "width": 512, "height": 512},
    "image": SITE + "assets/img/og-cover.png",
    "email": "nc@cookiesencode.us",
    "address": [{"@type": "PostalAddress", "streetAddress": "2870 Liberty Street, 36", "addressLocality": "Dallas", "addressRegion": "TX", "postalCode": "75212", "addressCountry": "US"},
                {"@type": "PostalAddress", "addressLocality": "Cochrane", "addressRegion": "AB", "addressCountry": "CA"}],
    "sameAs": ["https://www.linkedin.com/company/cookiesencode/", "https://www.trustpilot.com/review/dallaswebagency.us"],
    "alternateName": "Dallas Web Agency",
}

SERVICE_PREFIXES = ("services/", "agency-partners/white-label-ai/")

CRUMB_NAMES = {"services": "How we help", "ai-automation": "AI & Automation", "custom-software": "Custom Software",
    "digital-growth": "Digital Growth", "agency-partners": "For agencies", "blog": "Blog", "case-studies": "Case studies", "roofing-company-marketing": "Roofing marketing", "tree-service-marketing": "Tree service marketing", "cleaning-company-marketing": "Cleaning company marketing", "cleaning-company-hiring": "Hire and keep cleaners", "cleaning-company-phone-script": "Phone script", "cleaning-cancellation-policy": "Cancellation policy", "testimonials": "Testimonials"}


def bitfield(seed, cols, rows):
    """Brand bitfield: sparse 4x4 bits on a 10px grid, brighter towards the right."""
    rnd = random.Random(int(seed))
    out = [f'<svg class="bitfield" viewBox="0 0 {cols*10} {rows*10}" aria-hidden="true" preserveAspectRatio="xMaxYMax meet">']
    for r in range(rows):
        for c in range(cols):
            weight = (c / cols) ** 1.6
            if rnd.random() < 0.18 + 0.42 * weight:
                roll = rnd.random() * (0.55 + weight)
                tone = 0 if roll < .35 else 1 if roll < .6 else 2 if roll < .85 else 3 if roll < 1.05 else 4
                out.append(f'<rect class="bt{tone}" x="{c*10+3}" y="{r*10+3}" width="4" height="4"/>')
    out.append("</svg>")
    return "".join(out)


def build_page(src):
    raw = src.read_text()
    m = re.match(r"\s*<!--meta (.*?)-->\s*", raw, re.S)
    meta = json.loads(m.group(1))
    body = raw[m.end():]
    path = meta["path"]
    depth = path.count("/")
    base = "../" * depth if depth else "./"
    base = meta.get("base", base)
    url = SITE + path

    graph = [ORG, {"@type": "WebSite", "@id": SITE + "#website", "url": SITE, "name": "Cookies Encode",
                   "publisher": {"@id": SITE + "#organization"}}]
    graph.append({"@type": "WebPage", "@id": url + "#webpage", "url": url, "name": meta["title"], "description": meta["description"],
                  "isPartOf": {"@id": SITE + "#website"}, "about": {"@id": SITE + "#organization"}, "inLanguage": "en"})
    if path:
        items, acc = [{"@type": "ListItem", "position": 1, "name": "Home", "item": SITE}], ""
        segs = [s for s in path.split("/") if s]
        for i, s in enumerate(segs):
            acc += s + "/"
            name = meta.get("crumb") if i == len(segs) - 1 and meta.get("crumb") else CRUMB_NAMES.get(s, meta["title"].split(" | ")[0] if i == len(segs) - 1 else s.replace("-", " ").title())
            items.append({"@type": "ListItem", "position": i + 2, "name": name, "item": SITE + acc})
        graph.append({"@type": "BreadcrumbList", "@id": url + "#breadcrumb", "itemListElement": items})
    if path.startswith(SERVICE_PREFIXES) and path != "services/":
        name = meta["title"].split(" | ")[0]
        graph.append({"@type": "Service", "@id": url + "#service", "name": name, "serviceType": meta.get("service_type", name),
                      "description": meta["description"], "url": url, "provider": {"@id": SITE + "#organization"},
                      "areaServed": ORG["areaServed"], "audience": {"@type": "BusinessAudience", "audienceType": "Small and mid-sized businesses, startups and agencies"}})
    graph += meta.get("schema", [])
    schema = json.dumps({"@context": "https://schema.org", "@graph": graph}, indent=2)

    sprite = (SRC / "partials/sprite.svg").read_text()
    header = (SRC / "partials/header.html").read_text()
    footer = (SRC / "partials/footer.html").read_text()

    robots = '\n  <meta name="robots" content="noindex, follow">' if meta.get("noindex") else ""
    # Optional per-page social tags: "image_alt" and "published" (YYYY-MM-DD)
    extra = ""
    if meta.get("image_alt"):
        extra += f'\n  <meta property="og:image:alt" content="{meta["image_alt"]}">\n  <meta name="twitter:image:alt" content="{meta["image_alt"]}">'
    if meta.get("published"):
        extra += f'\n  <meta property="article:published_time" content="{meta["published"]}">\n  <meta property="article:modified_time" content="{meta.get("modified", meta["published"])}">'
    html = HEAD.format(title=meta["title"], description=meta["description"], url=url, base=base, schema=schema, site=SITE, robots=robots, ver=VER, ogimg=meta.get("image", "assets/img/og-cover.png"), ogtype=meta.get("og_type", "website"), extra=extra)
    html += sprite + header + '<main id="main">\n' + body + "</main>\n" + footer
    html += f'<script src="{base}assets/js/analytics.js?v={VER}" defer></script>\n<script src="{base}assets/js/main.js?v={VER}" defer></script>\n<script src="{base}assets/js/chat.js?v={VER}" defer></script>\n</body>\n</html>\n'

    for key in NAV_KEYS:
        html = html.replace("{{nav:%s}}" % key, 'aria-current="page"' if meta.get("nav") == key else "")
    html = html.replace("{{base}}", base)
    html = re.sub(r"\{\{bitfield:(\d+):(\d+):(\d+)\}\}", lambda g: bitfield(*map(int, g.groups())), html)
    html = re.sub(r' +>', '>', html)

    out = ROOT / path / "index.html" if path != "404.html" else ROOT / "404.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html)
    return out.relative_to(ROOT)


def write_sitemap():
    """lastmod only moves when a page's built HTML changes (tracked in sitemap-dates.json)."""
    from datetime import date
    dates_file = ROOT / "sitemap-dates.json"
    try: dates = json.loads(dates_file.read_text())
    except Exception: dates = {}
    urls, llms = [], {}
    for page in sorted((SRC / "pages").rglob("*.html")):
        m = re.match(r"\s*<!--meta (.*?)-->", page.read_text(), re.S)
        meta = json.loads(m.group(1))
        if meta.get("noindex") or meta["path"] == "404.html":
            continue
        depth = meta["path"].count("/")
        pr = "1.0" if not meta["path"] else "0.8" if depth == 1 else "0.7"
        built = (ROOT / meta["path"] / "index.html").read_text()
        built = re.sub(r"\?v=[0-9a-f]{8}", "", built)
        h = _h.md5(built.encode()).hexdigest()
        rec = dates.get(meta["path"])
        if not rec or rec["hash"] != h:
            rec = dates[meta["path"]] = {"hash": h, "lastmod": date.today().isoformat()}
        urls.append(f"  <url><loc>{SITE}{meta['path']}</loc><lastmod>{rec['lastmod']}</lastmod><priority>{pr}</priority></url>")
        sec = "Industries" if meta["path"].startswith(("roofing-", "tree-service-", "cleaning-")) else "Case studies" if meta["path"].startswith("case-studies/") else "Blog" if meta["path"].startswith("blog/") and meta["path"] != "blog/" else "Services" if meta["path"].startswith(SERVICE_PREFIXES) else "Company"
        if meta["path"] not in ("privacy-policy/", "terms/"):
            llms.setdefault(sec, []).append(f"- [{meta['title'].split(' | ')[0]}]({SITE}{meta['path']}): {meta['description']}")
    dates_file.write_text(json.dumps(dates, indent=1, sort_keys=True) + "\n")
    intro = ("# Cookies Encode\n\n> Cookies Encode (formerly Dallas Web Agency) is a monthly AI and custom software team for small and mid-sized businesses, "
             "startups and agencies. We build AI agents, automations, chatbots, MCP servers and custom software, and run AI SEO, GEO and paid ads. "
             "Monthly plans start at $999. Based in Dallas, Texas, serving North America, Europe and Australia. Contact: nc@cookiesencode.us\n\n")
    (ROOT / "llms.txt").write_text(intro + "".join(f"## {k}\n\n" + "\n".join(v) + "\n\n" for k, v in [(k, llms[k]) for k in ("Services", "Industries", "Case studies", "Company", "Blog") if k in llms]))
    (ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(urls) + "\n</urlset>\n")
    ai_bots = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "anthropic-ai",
               "PerplexityBot", "Perplexity-User", "Google-Extended", "Googlebot", "Bingbot", "Applebot", "Applebot-Extended",
               "Meta-ExternalAgent", "Meta-ExternalFetcher", "Amazonbot", "DuckAssistBot", "CCBot", "cohere-ai", "MistralAI-User",
               "YouBot", "Bytespider", "Diffbot"]
    rules = "# Search engines and AI assistants are welcome to crawl and cite this site\n\nUser-agent: *\nAllow: /\n\n"
    rules += "".join(f"User-agent: {b}\nAllow: /\n\n" for b in ai_bots)
    (ROOT / "robots.txt").write_text(rules + f"Sitemap: {SITE}sitemap.xml\n")
    return len(urls)


if __name__ == "__main__":
    for page in sorted((SRC / "pages").rglob("*.html")):
        print("built", build_page(page))
    print("sitemap urls", write_sitemap())
