# -*- coding: utf-8 -*-
"""Gera as páginas de letra de cada música (/musicas/...), o sitemap.xml e o robots.txt — para o Google."""
import json, re, html, os, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://jujujacare.com.br'
DADOS = json.load(open(os.path.join(ROOT, 'scripts', 'musicas.json'), encoding='utf-8'))
HOJE = datetime.date.today().isoformat()


def iso_dur(s):
    m, s = divmod(int(s), 60)
    return 'PT%dM%dS' % (m, s)


def limpa_letra(t):
    out = []
    for l in t.split('\n'):
        l = l.strip()
        if re.match(r'^\[(efeitos|instrumental|som)', l, re.I):
            continue
        l = re.sub(r'^\[(Juju|THETHECO|Thetheco)\]\s*', '', l)
        m = re.match(r'^\[(.+?)\]$', l)
        if m:
            nome = m.group(1).lower()
            rot = 'Refrão' if ('chorus' in nome or 'refr' in nome) and 'pre' not in nome else ''
            out.append(('sec', rot))
            continue
        if l.startswith('(') and l.endswith(')'):
            l = l[1:-1]
        out.append(('l', l))
    blocos, cur = [], []
    for k, v in out:
        if k == 'sec' or (k == 'l' and not v):
            if cur: blocos.append(cur); cur = []
            if k == 'sec' and v: cur = [('t', v)]
        else:
            cur.append(('l', v))
    if cur: blocos.append(cur)
    h = ''
    for b in blocos:
        if not [x for x in b if x[0] == 'l']: continue
        h += '<p>' + '<br>'.join(('<b>%s</b>' % html.escape(v)) if k == 't' else html.escape(v) for k, v in b) + '</p>\n'
    return h


CSS = '''/* Vidro (Liquid Glass) só nas barras e botões */
footer{background:linear-gradient(180deg,rgba(78,52,110,.92),rgba(51,32,74,.96));box-shadow:inset 0 1px 0 rgba(255,255,255,.25)}
.btn{position:relative;isolation:isolate;overflow:hidden;-webkit-backdrop-filter:blur(12px) saturate(180%);backdrop-filter:blur(12px) saturate(180%)}
.btn::before{content:"";position:absolute;z-index:-1;left:10%;right:10%;top:3px;height:45%;border-radius:999px;background:linear-gradient(rgba(255,255,255,.6),rgba(255,255,255,0));pointer-events:none}
.btn::after{content:"";position:absolute;z-index:-1;inset:0;border-radius:inherit;box-shadow:inset 0 -6px 12px rgba(0,0,0,.12),inset 0 2px 0 rgba(255,255,255,.45);pointer-events:none}

:root{--ol:#33204a;--g:#5cc93b;--y:#ffe14d;--bg:#fffbea;--fg:#33204a;--card:#fff}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#1d1229;--fg:#f4ecff;--card:#2b1840}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:18px/1.6 'Baloo 2',system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
a{color:#2f9a37;font-weight:700}header{background:linear-gradient(160deg,#9be15d,#5cc93b);border-bottom:5px solid var(--ol)}
header .w{max-width:900px;margin:0 auto;padding:10px 16px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
header img{height:48px}header nav{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}
header nav a{background:#fff;color:#33204a;border:3px solid #33204a;border-radius:999px;padding:2px 14px;text-decoration:none;font-size:16px}
main{max-width:900px;margin:0 auto;padding:18px 16px 50px}h1{font-size:clamp(28px,6vw,42px);line-height:1.1;margin:8px 0 6px}
.sub{opacity:.85;margin:0 0 16px}.vid{position:relative;aspect-ratio:16/9;border:5px solid #33204a;border-radius:20px;overflow:hidden;background:#000;cursor:pointer}
.vid img{width:100%;height:100%;object-fit:cover;display:block}.vid iframe{width:100%;height:100%;border:0;display:block}
.vid .pl{position:absolute;inset:0;margin:auto;width:84px;height:60px;background:#ff2b3d;border-radius:18px;border:4px solid #fff}
.vid .pl:after{content:"";position:absolute;left:32px;top:14px;border-left:24px solid #fff;border-top:14px solid transparent;border-bottom:14px solid transparent}
.letra{background:var(--card);border:4px solid #33204a;border-radius:22px;padding:8px 20px;margin-top:20px;font-size:19px}
.letra b{color:#ff8c1a}.faq h3{margin:14px 0 0;font-size:20px;color:#2f9a37}.ficha{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;background:var(--card);border:4px solid #33204a;border-radius:22px;padding:14px 20px}.ficha dt{font-weight:800}.ficha dd{margin:0}.fontes{font-size:16px}.faq p{margin:2px 0 10px}.cta{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0}
.cta a{background:#ffe14d;color:#33204a;border:4px solid #33204a;border-radius:999px;padding:6px 18px;text-decoration:none;box-shadow:0 4px 0 #33204a}
.cta a.r{background:#ff2b3d;color:#fff}.lista{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px;padding:0;list-style:none}
.lista a{display:block;background:var(--card);border:4px solid #33204a;border-radius:18px;overflow:hidden;text-decoration:none;color:var(--fg)}
.lista img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block}.lista span{display:block;padding:8px 12px;font-size:17px;line-height:1.25}
footer{text-align:center;font-size:14px;opacity:.8;padding:20px}
'''
LOGO = '/jogos/img/logo.webp'
SAME = ['https://www.youtube.com/@Jujujacare', 'https://www.instagram.com/canaljujujacare/', 'https://www.tiktok.com/@canaljujujacare',
        'https://open.spotify.com/artist/6iXs2ZpaonFvPbIYgu13bF', 'https://music.apple.com/br/artist/juju-jacar%C3%A9/6823607772',
        'https://www.deezer.com/br/artist/422902472', 'https://music.youtube.com/channel/UCRRKTRxeTWUQI7A02zsxXKQ']
ORG = {"@type": "Organization", "@id": SITE + "/#org", "name": "Juju Jacaré", "url": SITE + "/", "logo": SITE + "/icon-512.png",
       "founder": {"@type": "Person", "name": "Everton Lima"}, "email": "contato@jujujacare.com.br", "sameAs": SAME}
ARTISTA = {"@type": "MusicGroup", "@id": SITE + "/#artista", "name": "Juju Jacaré", "genre": "Música infantil", "url": SITE + "/", "sameAs": SAME}
MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro']
def data_br(iso):
    y, mo, d = iso[:10].split('-'); return f"{int(d)} de {MESES[int(mo)-1]} de {y}"


def head(title, desc, url, img, extra_ld):
    ld = json.dumps(extra_ld, ensure_ascii=False)
    return f'''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(title)}</title><meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{url}"><link rel="icon" href="/icon-192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="video.other"><meta property="og:site_name" content="Juju Jacaré"><meta property="og:locale" content="pt_BR">
<meta property="og:url" content="{url}"><meta property="og:title" content="{html.escape(title)}"><meta property="og:description" content="{html.escape(desc)}">
<meta property="og:image" content="{img}"><meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preconnect" href="https://i.ytimg.com"><link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;800&display=swap" rel="stylesheet">
<style>{CSS}</style>
<script type="application/ld+json">{ld}</script></head><body>
<header><div class="w"><a href="/"><img src="{LOGO}" alt="Juju Jacaré" width="130" height="48"></a>
<nav><a href="/colorir/">🖍️ Colorir</a><a href="/musicas/">🎵 Letras</a><a href="/jogos/">🎮 Jogos</a><a href="/#clipes">🎬 Clipes</a></nav></div></header>'''


FOOT = '''<footer>© 2026 Juju Jacaré · Músicas infantis animadas · <a href="/sobre/">Sobre o Juju Jacaré</a> · <a href="/privacidade.html">Política de Privacidade</a></footer>
<script>document.querySelectorAll('.vid[data-id]').forEach(function(v){v.addEventListener('click',function(){v.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+v.dataset.id+'?autoplay=1&rel=0&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Clipe"></iframe>';});});</script>
<script src="/newsletter.js" defer></script>
</body></html>'''

for m in DADOS:
    m['letra_html'] = limpa_letra(m['letra'])
    m['letra_txt'] = '\n'.join(l for l in (re.sub(r'^\[(Juju|THETHECO|Thetheco)\]\s*', '', x.strip()) for x in m['letra'].split('\n')) if l and not l.startswith('['))
os.makedirs(os.path.join(ROOT, 'musicas'), exist_ok=True)
urls = [(SITE + '/', '1.0'), (SITE + '/jogos/', '0.9'), (SITE + '/musicas/', '0.9'), (SITE + '/colorir/', '0.9'), (SITE + '/privacidade.html', '0.2')]
for m in DADOS:
    url = f"{SITE}/musicas/{m['slug']}/"
    thumb = f"https://i.ytimg.com/vi/{m['id']}/maxresdefault.jpg"
    titulo = m.get('titulo') or f"{m['nome']} – Letra e Clipe | Juju Jacaré"
    desc = m['desc']
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "VideoObject", "name": m['titulo_yt'], "description": desc, "thumbnailUrl": [thumb, f"https://i.ytimg.com/vi/{m['id']}/hqdefault.jpg"],
         "uploadDate": m['upload'], "duration": iso_dur(m['dur']), "embedUrl": f"https://www.youtube.com/embed/{m['id']}",
         "contentUrl": f"https://www.youtube.com/watch?v={m['id']}", "inLanguage": "pt-BR", "isFamilyFriendly": True,
         "publisher": {"@id": SITE + "/#org"}},
        ORG, ARTISTA,
        {"@type": "MusicRecording", "name": m['nome'], "url": url, "byArtist": {"@id": SITE + "/#artista"}, "duration": iso_dur(m['dur']),
         "datePublished": m['upload'][:10], "inLanguage": "pt-BR", "recordingOf": {"@type": "MusicComposition", "name": m['nome']}},
        {"@type": "MusicComposition", "name": m['nome'], "inLanguage": "pt-BR", "lyrics": {"@type": "CreativeWork", "text": m['letra_txt'][:4000]},
         "composer": {"@id": SITE + "/#org"}},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Juju Jacaré", "item": SITE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Letras das músicas", "item": SITE + "/musicas/"},
            {"@type": "ListItem", "position": 3, "name": m['nome'], "item": url}]}]}
    faq = m.get('faq') or []
    if faq:
        ld["@graph"].append({"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]})
    faq_html = ('<h2>Perguntas das crianças (e dos pais)</h2><div class="letra faq">' + ''.join(f'<h3>{html.escape(q)}</h3><p>{html.escape(a)}</p>' for q, a in faq) + '</div>') if faq else ''
    fontes = m.get('fontes') or []
    fontes_html = ('<h2>Fontes</h2><ul class="fontes">' + ''.join(f'<li><a href="{u}" target="_blank" rel="noopener">{html.escape(t)}</a></li>' for t, u in fontes) + '</ul>') if fontes else ''
    ficha = (f'<h2>Sobre a música “{html.escape(m["nome"])}”</h2><dl class="ficha">'
             f'<dt>Artista</dt><dd><a href="/sobre/">Juju Jacaré</a></dd>'
             f'<dt>Lançamento</dt><dd><time datetime="{m["upload"][:10]}">{data_br(m["upload"])}</time></dd>'
             f'<dt>Duração</dt><dd>{int(m["dur"])//60} min {int(m["dur"])%60:02d} s</dd>'
             f'<dt>Idioma</dt><dd>Português (Brasil)</dd>'
             f'<dt>Público</dt><dd>Crianças da educação infantil, com pais e professores</dd>'
             f'<dt>Onde ouvir</dt><dd><a href="https://www.youtube.com/watch?v={m["id"]}" target="_blank" rel="noopener">YouTube</a> · <a href="/ouvir/">Spotify, Apple Music e Deezer</a></dd></dl>')
    outras = ''.join(f'<li><a href="/musicas/{o["slug"]}/"><img loading="lazy" width="320" height="180" src="https://i.ytimg.com/vi/{o["id"]}/mqdefault.jpg" alt="{html.escape(o["nome"])}"><span>{html.escape(o["nome"])}</span></a></li>'
                     for o in DADOS if o is not m)
    pg = head(titulo, desc, url, thumb, ld) + f'''
<main><article><h1>{html.escape(m['nome'])} 🐊</h1><p class="sub">{html.escape(desc)}</p>
<div class="vid" data-id="{m['id']}" role="button" aria-label="Assistir ao clipe {html.escape(m['nome'])}"><img fetchpriority="high" width="480" height="360" src="https://i.ytimg.com/vi/{m['id']}/hqdefault.jpg" alt="Clipe {html.escape(m['nome'])} do Juju Jacaré"><span class="pl"></span></div>
<div class="cta"><a class="r" href="https://www.youtube.com/watch?v={m['id']}" target="_blank" rel="noopener">▶ Ver no YouTube</a><a href="/jogos/">🎮 Jogos grátis do Juju</a><a href="/musicas/">🎵 Todas as letras</a></div>
<h2>Letra de “{html.escape(m['nome'])}”</h2><div class="letra">{m['letra_html']}</div>
{ficha}
{faq_html}
{fontes_html}
</article>
<h2>Outras músicas do Juju Jacaré</h2><ul class="lista">{outras}</ul></main>''' + FOOT
    os.makedirs(os.path.join(ROOT, 'musicas', m['slug']), exist_ok=True)
    open(os.path.join(ROOT, 'musicas', m['slug'], 'index.html'), 'w', encoding='utf-8').write(pg)
    urls.append((url, '0.8'))

# índice das letras
ld = {"@context": "https://schema.org", "@type": "ItemList", "name": "Letras das músicas do Juju Jacaré",
      "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": f"{SITE}/musicas/{m['slug']}/", "name": m['nome']} for i, m in enumerate(DADOS)]}
lista = ''.join(f'<li><a href="/musicas/{m["slug"]}/"><img loading="lazy" width="320" height="180" src="https://i.ytimg.com/vi/{m["id"]}/mqdefault.jpg" alt="{html.escape(m["nome"])}"><span>{html.escape(m["nome"])}</span></a></li>' for m in DADOS)
pg = head('Letras de Músicas Infantis com Clipes | Juju Jacaré',
          'Letras de músicas infantis com clipes: Natal Errado, Som Errado, Casa Errada, Filhote Errado, Número Errado, hora do banho, escovar os dentes e mais.',
          SITE + '/musicas/', SITE + '/og-juju.jpg', ld) + f'''
<main><h1>Letras das músicas do Juju Jacaré 🎵</h1><p class="sub">Escolha uma música para ver a letra e cantar junto com o clipe!</p>
<ul class="lista">{lista}</ul></main>''' + FOOT
open(os.path.join(ROOT, 'musicas', 'index.html'), 'w', encoding='utf-8').write(pg)

# ---------- página /sobre/ (entidade citável) ----------
import subprocess
VID = json.load(open(os.path.join(ROOT, 'videos.json'), encoding='utf-8'))
longos = [v for v in VID if not v.get('short')]; shorts = [v for v in VID if v.get('short')]
datas = sorted(v['date'][:10] for v in VID)
ini = data_br(datas[0]) if datas else ''
SOBRE_FAQ = [
    ["Quem é o Juju Jacaré?", "O Juju Jacaré é um personagem infantil brasileiro: um jacaré verde de cachecol vermelho que canta, dança e ensina bons hábitos em músicas animadas para crianças pequenas."],
    ["Quem criou o Juju Jacaré?", "O Juju Jacaré foi criado por Everton Lima, que produz as músicas, os clipes animados e os jogos do canal."],
    ["Para que idade são as músicas do Juju Jacaré?", "Para crianças da educação infantil, de 1 a 6 anos, com letras curtas, repetição e brincadeiras de participar (como gritar NÃÃÃO nos vídeos \"errados\")."],
    ["Onde assistir e ouvir o Juju Jacaré?", "Os clipes estão no YouTube (@Jujujacare) e as músicas estão no Spotify, Apple Music, Deezer e YouTube Music. No site há letras, jogos e desenhos para colorir grátis."],
    ["Quais são as músicas mais conhecidas do Juju Jacaré?", "As séries \"Tá Tudo Errado\" (Som Errado, Cor Errada, Casa Errada, Filhote Errado, Número Errado) e as músicas de rotina, como Hora de Escovar os Dentes, Hora do Banho e Mãozinhas na Água."],
    ["O conteúdo do Juju Jacaré é gratuito?", "Sim. Os clipes, as letras, os jogos e os desenhos para colorir do site são gratuitos."],
    ["Como entrar em contato com o Juju Jacaré?", "Pelo e-mail contato@jujujacare.com.br, para parcerias, escolas e imprensa."],
]
fatos = [("Personagem", "Jacaré verde de cachecol vermelho"), ("Criador", "Everton Lima"), ("País", "Brasil"), ("Idioma", "Português"),
         ("Público", "Crianças de 1 a 6 anos, pais e professores"), ("No YouTube desde", ini),
         ("Clipes no canal", f"{len(longos)} vídeos e {len(shorts)} Shorts (atualizado automaticamente)"),
         ("Letras no site", f"{len(DADOS)} músicas com letra completa"), ("Contato", "contato@jujujacare.com.br")]
ld = {"@context": "https://schema.org", "@graph": [ORG, ARTISTA,
      {"@type": "AboutPage", "url": SITE + "/sobre/", "name": "Sobre o Juju Jacaré", "inLanguage": "pt-BR", "about": {"@id": SITE + "/#org"}, "dateModified": datas[-1] if datas else HOJE},
      {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in SOBRE_FAQ]}]}
rec = ''.join(f'<li><a href="/musicas/{m["slug"]}/">{html.escape(m["nome"])}</a></li>' for m in sorted(DADOS, key=lambda x: x['upload'], reverse=True)[:8])
pg = head('Sobre o Juju Jacaré – Quem é, Quem Criou e Onde Ouvir | Juju Jacaré',
          'Quem é o Juju Jacaré, quem criou, para que idade são as músicas e onde ouvir: fatos, números do canal e perguntas frequentes sobre o personagem infantil.',
          SITE + '/sobre/', SITE + '/og-juju.jpg', ld) + f"""
<main><article><h1>Sobre o Juju Jacaré 🐊</h1>
<p class="sub">O Juju Jacaré é um canal infantil brasileiro de músicas animadas: um jacaré verde que canta, dança e ensina bons hábitos, cores, números e sons dos animais para crianças pequenas.</p>
<h2>Fatos sobre o Juju Jacaré</h2><dl class="ficha">{''.join(f'<dt>{k}</dt><dd>{html.escape(v)}</dd>' for k, v in fatos)}</dl>
<h2>Perguntas frequentes</h2><div class="letra faq">{''.join(f'<h3>{html.escape(q)}</h3><p>{html.escape(a)}</p>' for q, a in SOBRE_FAQ)}</div>
<h2>Músicas mais recentes</h2><ul>{rec}</ul>
<h2>Onde encontrar o Juju</h2><ul>{''.join(f'<li><a href="{u}" rel="me noopener" target="_blank">{n}</a></li>' for n, u in zip(['YouTube', 'Instagram', 'TikTok', 'Spotify', 'Apple Music', 'Deezer', 'YouTube Music'], SAME))}</ul>
</article></main>""" + FOOT
os.makedirs(os.path.join(ROOT, 'sobre'), exist_ok=True)
open(os.path.join(ROOT, 'sobre', 'index.html'), 'w', encoding='utf-8').write(pg)

# ---------- llms.txt (resumo do site para IAs; opcional) ----------
open(os.path.join(ROOT, 'llms.txt'), 'w', encoding='utf-8').write(
    "# Juju Jacaré\n\n> Canal infantil brasileiro de músicas animadas (1 a 6 anos), criado por Everton Lima. Letras, clipes, jogos e desenhos para colorir grátis.\n\n"
    "## Páginas principais\n- [Sobre o Juju Jacaré](" + SITE + "/sobre/): quem é, quem criou, fatos e perguntas frequentes\n"
    "- [Letras das músicas](" + SITE + "/musicas/)\n- [Jogos educativos](" + SITE + "/jogos/)\n- [Desenhos para colorir](" + SITE + "/colorir/)\n\n## Músicas\n" +
    ''.join(f"- [{m['nome']}]({SITE}/musicas/{m['slug']}/): {m['desc']}\n" for m in DADOS))

# ---------- sitemap (lastmod real) e robots ----------
def git_data(rel):
    try:
        o = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', rel], cwd=ROOT, capture_output=True, text=True).stdout.strip()
        return o or HOJE
    except Exception:
        return HOJE
ult = max(m['upload'][:10] for m in DADOS)
lm = {SITE + '/': max(ult, git_data('index.html')), SITE + '/musicas/': ult, SITE + '/jogos/': git_data('jogos/index.html'),
      SITE + '/colorir/': git_data('colorir/index.html'), SITE + '/privacidade.html': git_data('privacidade.html'), SITE + '/sobre/': max(datas[-1], git_data('sobre/index.html')) if datas else HOJE}
for m in DADOS:
    rel = f"musicas/{m['slug']}/index.html"
    mudou = subprocess.run(['git', 'diff', '--quiet', '--', rel], cwd=ROOT).returncode != 0
    lm[f"{SITE}/musicas/{m['slug']}/"] = HOJE if mudou else max(m['upload'][:10], git_data(rel))
urls.insert(4, (SITE + '/sobre/', '0.7'))
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(
    f'  <url><loc>{u}</loc><lastmod>{lm.get(u, HOJE)}</lastmod></url>\n' for u, p in urls) + '</urlset>\n'
open(os.path.join(ROOT, 'sitemap.xml'), 'w').write(sm)
BOTS = ['OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'PerplexityBot', 'Perplexity-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot',
        'Google-Extended', 'Applebot', 'Applebot-Extended', 'Bingbot', 'Googlebot', 'DuckAssistBot', 'Meta-ExternalAgent', 'Amazonbot', 'CCBot']
open(os.path.join(ROOT, 'robots.txt'), 'w').write(
    '# Juju Jacaré – buscadores e IAs são bem-vindos\nUser-agent: *\nAllow: /\nDisallow: /email/\n\n' +
    ''.join(f'User-agent: {b}\n' for b in BOTS) + 'Allow: /\nDisallow: /email/\n\n' + f'Sitemap: {SITE}/sitemap.xml\n')
print(len(DADOS), 'músicas;', len(urls), 'urls no sitemap')
