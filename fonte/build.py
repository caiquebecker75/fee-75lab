"""Monta o deck do fee: fonte/telas.html + ícones + moldura -> index.html; CSS e JS -> assets/.

Rodar: python3 fonte/build.py
Gera duas versões a partir das mesmas telas:
  - index.html (raiz): os sete pacotes, do ZERO ao Enterprise;
  - v2/index.html: sem o ZERO (seis pacotes, do PP ao Enterprise). Usa os assets da raiz.
O que só existe na versão com ZERO tem data-linha-so="v1" (a linha inteira sai na v2);
os textos que mudam estão em V2_TROCAS.
"""
import pathlib
import re
import time

RAIZ = pathlib.Path(__file__).resolve().parent.parent
F = RAIZ / 'fonte'
V = time.strftime('%Y%m%d%H%M%S')
PDF = 'Fee-75LAB.pdf'
NOME_PDF = 'Fee 75 LAB.pdf'

css = ''.join((F / n).read_text() for n in ('base.css', 'quem-somos.css', 'credenciais.css', 'fee.css'))
(RAIZ / 'assets' / 'deck.css').write_text(css)
(RAIZ / 'assets' / 'deck.js').write_text((F / 'deck.js').read_text())
(RAIZ / 'versao.txt').write_text(V)

icones = (F / 'icones.svg').read_text()
TELAS = (F / 'telas.html').read_text()

# versão sem ZERO: textos que mudam (cada um tem de existir uma vez só nas telas)
V2_TROCAS = [
    ('Sete pacotes, do ZERO ao Enterprise', 'Seis pacotes, do PP ao Enterprise'),
    ('fee 75 lab · do zero ao enterprise · hora de squad ·', 'fee 75 lab · do pp ao enterprise · hora de squad ·'),
    ('A barra é o desconto sobre a hora avulsa; no ZERO não há franquia nem valor fixo, paga-se só a hora usada, ao preço cheio.',
     'A barra é o desconto sobre a hora avulsa de R$ 700, o mesmo preço da hora extra em qualquer pacote.'),
    ('data-titulo="Os sete pacotes"', 'data-titulo="Os seis pacotes"'),
    ('Sete formatos, do sob demanda', 'Seis formatos, da porta de entrada'),
    (' (no ZERO, todas as horas × R$ 700)', ''),
]


def telas_da(versao):
    fora = 'v2' if versao == 'v1' else 'v1'
    t = '\n'.join(l for l in TELAS.split('\n') if f'data-linha-so="{fora}"' not in l)
    if versao == 'v2':
        for a, b in V2_TROCAS:
            assert t.count(a) == 1, ('texto da v2 não encontrado nas telas', a)
            t = t.replace(a, b)
        assert 'ZERO' not in t, 'sobrou ZERO na versão sem ZERO'
        t = t.replace('src="assets/', 'src="../assets/').replace('href="assets/', 'href="../assets/')
    return t


def montar(versao):
    v2 = versao == 'v2'
    R = '../' if v2 else ''
    pasta = RAIZ / 'v2' if v2 else RAIZ
    pasta.mkdir(exist_ok=True)
    telas = telas_da(versao)
    total = len(re.findall(r'class="tela ', telas))
    desc = ('em seis pacotes, do PP ao Enterprise' if v2 else 'em sete pacotes, do ZERO ao Enterprise')
    ogdesc = ('Seis pacotes' if v2 else 'Sete pacotes')
    url = 'https://projetos.75lab.com.br/fee-75lab/' + ('v2/' if v2 else '')
    og = url + ('og.jpg' if v2 else 'assets/og.jpg')
    raiz_attr = ' data-raiz="../"' if v2 else ''
    (pasta / 'versao.txt').write_text(V)
    html = f'''<!doctype html>
<html lang="pt-BR"{raiz_attr}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta id="versaoDeck" content="{V}">
<title>75 LAB · FEE de atendimento</title>
<meta name="description" content="Fee 75 LAB: um time de estratégia, criação, 3D e engenharia de PDV reservado para a sua marca todo mês, {desc}: quanto maior a franquia, menor o preço da hora.">
<meta property="og:title" content="75 LAB · FEE de atendimento">
<meta property="og:description" content="Trade que não para. {ogdesc} de horas de squad, 12 meses sem fidelidade.">
<meta property="og:image" content="{og}">
<link rel="icon" href="{R}assets/75lab-lime.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@700;900&family=Space+Grotesk:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{R}assets/deck.css?v={V}">
<script>
// o GitHub Pages guarda o HTML por 10 min: se já existe versão nova, recarrega com ela
fetch('versao.txt?t='+Date.now(),{{cache:'no-store'}}).then(r=>r.ok?r.text():'').then(v=>{{v=v.trim();if(v&&v!==document.getElementById('versaoDeck').content&&!location.search.includes('v='+v)){{const u=new URL(location.href);u.searchParams.set('v',v);location.replace(u);}}}}).catch(()=>{{}});
</script>
</head>
<body>

{icones}
<div id="wrap"><div id="stage" class="t-escuro capa">

{telas}
  <header id="topo">
    <div class="marcas">
      <img class="lab m-escuro" src="{R}assets/75lab-lime.png" alt="75 LAB"><img class="lab m-claro" src="{R}assets/75lab-black.png" alt="75 LAB">
    </div>
    <div class="dir"><span class="cap" id="capTxt"></span><a id="btnPdf" href="{PDF}" download="{NOME_PDF}" data-cursor="Baixar" aria-label="Baixar a apresentação em PDF"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M6 10l6 6 6-6M4 20h16"/></svg>Baixar PDF</a><button id="btnSumario" data-sumario data-cursor="Abrir"><span><i></i><i></i><i></i></span>Sumário</button></div>
  </header>
  <footer id="rodape">
    <span class="assin">75 LAB · FEE de atendimento · Quanto maior a franquia, menor a hora</span>
    <div class="nav"><button id="ant" aria-label="Tela anterior" data-cursor="Voltar">←</button><span id="cont">01 / {total:02d}</span><button id="prox" aria-label="Próxima tela" data-cursor="Seguir">→</button></div>
  </footer>
  <div id="prog"><i></i></div>
  <div id="wipe"><img src="{R}assets/75lab-black.png" alt=""></div>
  <nav id="sumario" aria-label="Sumário"><button class="botao mini fechar" data-cursor="Fechar">Fechar ✕</button><h2>Sumário · <span>FEE 75 LAB</span></h2><ol id="sumLista"></ol></nav>
  <div class="grao"></div>
</div></div>

<div id="caixa" role="dialog" aria-label="Imagem ampliada"><button class="fechar" data-cursor="Fechar">Fechar ✕</button><img id="cxImg" alt=""><p id="cxTxt"></p></div>
<div id="cursor"></div><div id="anel"><span id="anelTxt"></span></div>
<div id="gire"><img src="{R}assets/75lab-lime.png" alt="75 LAB"><div class="tel"></div><h3>Gire o celular</h3><p>A apresentação foi desenhada na horizontal. Deitado, o celular mostra a tela inteira.</p><button class="botao mini" id="verAssim">Ver assim mesmo</button><a class="botao mini" href="{PDF}" download="{NOME_PDF}">Baixar PDF</a></div>

<script src="{R}assets/deck.js?v={V}"></script>
</body>
</html>
'''
    (pasta / 'index.html').write_text(html)
    print('ok', versao, total, 'telas, versão', V)


montar('v1')
montar('v2')
