"""Assemble les pages publiques GhostJob à partir de pages/*.body.html.

En-tête, pied de page et <head> sont communs et définis ici, une seule fois.
Usage, depuis la racine du dépôt :  python3 tools/build_pages.py
Seule la bibliothèque standard est utilisée ; les pages générées sont versionnées
et publiées telles quelles (aucune étape de build au déploiement).
Première ligne de chaque source : métadonnées JSON (title, desc, script, nav).
"""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'pages'
OUT = ROOT

FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">\n'
         '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700&amp;family=Inter:wght@400;500;600&amp;display=swap">')

def nav(current):
    def a(href, label, key, cls=''):
        cur = ' aria-current="page"' if key == current else ''
        c = f' class="{cls}"' if cls else ''
        return f'<a{c} href="{href}"{cur}>{label}</a>'
    cta = '' if current == 'signaler' else '\n      <a class="btn btn-sm btn-accent" href="signaler.html">Signaler<span class="wide-only">&nbsp;une offre</span></a>'
    return ('<nav class="nav" aria-label="Navigation principale">\n'
            f'      {a("explorer.html", "Signalements", "explorer")}\n'
            f'      {a("methodologie.html", "Méthodologie", "methodologie", "wide-only")}{cta}\n'
            '    </nav>')

FOOTER = '''<footer class="site-footer">
  <div class="wrap">
    <div>
      <p class="wordmark-name">GhostJob</p>
      <p>Observatoire indépendant et communautaire des offres d'emploi suspectes. Un signalement documente une observation ; il ne constitue pas une preuve d'irrégularité.</p>
    </div>
    <div>
      <h2>Consulter</h2>
      <ul>
        <li><a href="explorer.html">Signalements publiés</a></li>
        <li><a href="methodologie.html">Méthodologie</a></li>
        <li><a href="methodologie.html#statuts">Lire un statut</a></li>
      </ul>
    </div>
    <div>
      <h2>Contribuer</h2>
      <ul>
        <li><a href="signaler.html">Signaler une offre</a></li>
        <li><a href="methodologie.html#reponse">Répondre ou contester</a></li>
        <li><a href="moderation.html">Espace modération (démonstration)</a></li>
      </ul>
    </div>
    <p class="footer-legal">Prototype 2026. Mentions légales, conditions d'utilisation, politique de confidentialité et politique de modération : à rédiger et à faire valider par un juriste avant toute ouverture publique.</p>
  </div>
</footer>'''

for body in sorted(SRC.glob('*.body.html')):
    first, rest = body.read_text().split('\n', 1)
    meta = json.loads(first)
    script = f'<script type="module" src="assets/js/{meta["script"]}.js"></script>' if meta.get('script') else ''
    robots = '\n<meta name="robots" content="noindex">' if meta.get('noindex') else ''
    page = f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{meta["title"]}</title>
<meta name="description" content="{meta["desc"]}">{robots}
<meta name="theme-color" content="#f6f4ee">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
{FONTS}
<link rel="stylesheet" href="assets/css/style.css">
{script}
</head>
<body>
<a class="skip" href="#contenu">Aller au contenu</a>
<div class="demo-bar"><div class="wrap"><strong>Démonstration.</strong> Les signalements et les entreprises présentés sont fictifs ; aucune donnée n'est enregistrée ni transmise.</div></div>
<header class="masthead">
  <div class="wrap">
    <a class="wordmark" href="index.html"><span class="wordmark-name">GhostJob</span><span class="wordmark-sub">Observatoire des offres d'emploi suspectes</span></a>
    {nav(meta["nav"])}
  </div>
</header>

{rest.strip()}

{FOOTER}
</body>
</html>
'''
    (OUT / body.name.replace('.body.html', '.html')).write_text(page)
    print('écrit', body.name.replace('.body.html', '.html'))
