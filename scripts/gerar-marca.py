"""Gera as ilustrações da marca própria do Anderson Donalds (public/marca/*.svg).

Tudo é desenhado aqui, em vetor: logo, capa e uma imagem por produto.
Rodar: python3 scripts/gerar-marca.py
"""
import os

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "marca")
os.makedirs(OUT, exist_ok=True)

LARANJA = "#F26B1D"
MARROM = "#4A2511"
CREME = "#FFF4E6"
PAO = "#E9A23B"
PAO_ESC = "#C97E22"
GERGELIM = "#FFF1CF"
ALFACE = "#5DAA3A"
QUEIJO = "#FFC83D"
CARNE = "#6B3518"
FRANGO = "#D9932E"
BACON = "#B83A26"
TOMATE = "#E1442F"


def svg(w, h, body):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
        f'width="{w}" height="{h}">{body}</svg>\n'
    )


def burger(x=0, y=0, s=1.0, recheio="carne", duplo=False, bacon=False, cheddar=False):
    """Hambúrguer centrado em (100, 100) num quadro de 200x200, transformado."""
    partes = []
    # sombra
    partes.append('<ellipse cx="100" cy="168" rx="70" ry="8" fill="#000" opacity=".12"/>')
    # pão de baixo
    partes.append(f'<rect x="32" y="140" width="136" height="22" rx="11" fill="{PAO_ESC}"/>')
    yy = 132
    camadas = ["carne", "carne"] if duplo else [recheio]
    for i, c in enumerate(camadas):
        cor = FRANGO if c == "frango" else CARNE
        partes.append(f'<rect x="28" y="{yy - 4}" width="144" height="18" rx="9" fill="{cor}"/>')
        if c == "frango":  # empanado
            for k in range(8):
                partes.append(f'<circle cx="{40 + k * 17}" cy="{yy + 1}" r="2.2" fill="#F3C477"/>')
        if cheddar or i == 0:
            gota = (
                f'<path d="M30 {yy - 6} H170 L162 {yy + 4} Q156 {yy + 14} 150 {yy + 4} '
                f'L110 {yy + 2} Q104 {yy + 16} 98 {yy + 2} L60 {yy + 3} Q54 {yy + 12} 48 {yy + 3} Z" '
                f'fill="{QUEIJO}"/>'
            )
            partes.append(gota)
        yy -= 20
    if bacon:
        partes.append(
            f'<path d="M30 {yy + 6} q12 -8 24 0 t24 0 t24 0 t24 0 t24 0 t20 0" '
            f'stroke="{BACON}" stroke-width="7" fill="none" stroke-linecap="round"/>'
        )
        yy -= 6
    # tomate e alface
    partes.append(f'<rect x="38" y="{yy}" width="124" height="9" rx="4.5" fill="{TOMATE}"/>')
    partes.append(
        f'<path d="M26 {yy - 2} q10 10 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 '
        f'L174 {yy + 4} L26 {yy + 4} Z" fill="{ALFACE}"/>'
    )
    # pão de cima
    topo = yy - 6
    partes.append(
        f'<path d="M30 {topo} Q30 {topo - 64} 100 {topo - 66} Q170 {topo - 64} 170 {topo} Z" fill="{PAO}"/>'
    )
    for gx, gy in [(70, -40), (95, -50), (120, -42), (82, -26), (110, -28), (140, -24), (58, -22)]:
        partes.append(
            f'<ellipse cx="{gx}" cy="{topo + gy}" rx="4" ry="2.2" fill="{GERGELIM}" '
            f'transform="rotate(-20 {gx} {topo + gy})"/>'
        )
    return f'<g transform="translate({x} {y}) scale({s})">{"".join(partes)}</g>'


def fritas(x=0, y=0, s=1.0):
    p = ['<ellipse cx="100" cy="176" rx="52" ry="7" fill="#000" opacity=".12"/>']
    for i, (fx, h, r) in enumerate(
        [(62, 70, -8), (74, 92, -4), (86, 80, 0), (98, 100, 2), (110, 84, 5), (122, 96, 8), (134, 72, 12)]
    ):
        p.append(
            f'<rect x="{fx}" y="{150 - h}" width="11" height="{h}" rx="3" fill="#F7C548" '
            f'stroke="#E0A92E" stroke-width="1.5" transform="rotate({r} {fx + 5} 150)"/>'
        )
    p.append(f'<path d="M52 92 L148 92 L138 176 L62 176 Z" fill="{LARANJA}"/>')
    p.append(f'<path d="M52 92 Q100 118 148 92 L146 104 Q100 128 54 104 Z" fill="#D85A12"/>')
    p.append(f'<circle cx="100" cy="146" r="16" fill="{CREME}"/>')
    p.append(
        f'<text x="100" y="152" text-anchor="middle" font-family="Arial, sans-serif" '
        f'font-weight="700" font-size="16" fill="{LARANJA}">AD</text>'
    )
    return f'<g transform="translate({x} {y}) scale({s})">{"".join(p)}</g>'


def copo(x=0, y=0, s=1.0, cor="#3B1E14", rotulo=LARANJA):
    p = ['<ellipse cx="100" cy="178" rx="40" ry="6" fill="#000" opacity=".12"/>']
    p.append('<rect x="104" y="14" width="7" height="48" rx="3" fill="#E94F37" transform="rotate(12 107 60)"/>')
    p.append('<path d="M58 54 L142 54 L132 176 L68 176 Z" fill="#FFFFFF" stroke="#E6E6E6" stroke-width="2"/>')
    p.append(f'<path d="M62 70 L138 70 L131 160 L69 160 Z" fill="{cor}" opacity=".92"/>')
    p.append(f'<rect x="52" y="44" width="96" height="14" rx="7" fill="{rotulo}"/>')
    p.append(f'<circle cx="100" cy="116" r="17" fill="{CREME}"/>')
    p.append(
        f'<text x="100" y="122" text-anchor="middle" font-family="Arial, sans-serif" '
        f'font-weight="700" font-size="16" fill="{rotulo}">AD</text>'
    )
    return f'<g transform="translate({x} {y}) scale({s})">{"".join(p)}</g>'


def agua():
    p = ['<ellipse cx="100" cy="180" rx="30" ry="5" fill="#000" opacity=".12"/>']
    p.append('<rect x="86" y="14" width="28" height="18" rx="4" fill="#2E86DE"/>')
    p.append('<path d="M84 32 H116 Q118 48 132 60 V170 Q132 178 124 178 H76 Q68 178 68 170 V60 Q82 48 84 32 Z" fill="#D6ECFF" stroke="#9CC9F0" stroke-width="2"/>')
    p.append('<rect x="68" y="92" width="64" height="44" fill="#2E86DE"/>')
    p.append(
        '<text x="100" y="120" text-anchor="middle" font-family="Arial, sans-serif" '
        'font-weight="700" font-size="14" fill="#fff">ÁGUA</text>'
    )
    return "".join(p)


def casquinha(sabor="baunilha"):
    cores = {
        "baunilha": ["#FFF3D6", "#FFF3D6", "#FFF3D6"],
        "chocolate": ["#6B3A1E", "#6B3A1E", "#6B3A1E"],
        "mista": ["#6B3A1E", "#FFF3D6", "#6B3A1E"],
    }[sabor]
    p = ['<ellipse cx="100" cy="184" rx="20" ry="4" fill="#000" opacity=".12"/>']
    p.append('<path d="M70 98 L130 98 L100 182 Z" fill="#E3A857"/>')
    for k in range(5):
        p.append(f'<path d="M{72 + k * 12} 100 L{100 + k * 3 - 6} 178" stroke="#C98B3D" stroke-width="2"/>')
        p.append(f'<path d="M{128 - k * 12} 100 L{100 - k * 3 + 6} 178" stroke="#C98B3D" stroke-width="2"/>')
    p.append(f'<ellipse cx="100" cy="94" rx="40" ry="16" fill="{cores[0]}" stroke="#E8D9B8" stroke-width="2"/>')
    p.append(f'<ellipse cx="100" cy="74" rx="31" ry="14" fill="{cores[1]}" stroke="#E8D9B8" stroke-width="2"/>')
    p.append(f'<ellipse cx="100" cy="56" rx="21" ry="11" fill="{cores[2]}" stroke="#E8D9B8" stroke-width="2"/>')
    p.append(f'<path d="M96 46 Q100 30 108 38" stroke="#E8D9B8" stroke-width="3" fill="{cores[2]}"/>')
    return "".join(p)


def combo(**kw):
    return fritas(-8, 18, 0.62) + copo(94, 10, 0.62) + burger(30, 40, 0.78, **kw)


def logo():
    return svg(
        200,
        200,
        f'<rect width="200" height="200" rx="44" fill="{LARANJA}"/>'
        f'<circle cx="100" cy="100" r="74" fill="{CREME}"/>'
        + burger(36, 18, 0.64)
        + f'<text x="100" y="168" text-anchor="middle" font-family="Arial, sans-serif" '
        f'font-weight="800" font-size="26" fill="{MARROM}">AD</text>',
    )


def capa():
    itens = []
    for i in range(9):
        for j in range(4):
            x = i * 150 - (40 if j % 2 else 0)
            y = j * 130 - 20
            desenho = [burger, fritas, copo][(i + j) % 3]
            itens.append(f'<g opacity=".16">{desenho(x, y, 0.55)}</g>')
    return svg(
        1200,
        480,
        f'<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
        f'<stop offset="0" stop-color="#FF8A3D"/><stop offset="1" stop-color="#D9480F"/>'
        f"</linearGradient></defs>"
        f'<rect width="1200" height="480" fill="url(#g)"/>'
        + "".join(itens)
        + burger(450, 90, 1.5)
        + fritas(300, 200, 0.9)
        + copo(760, 190, 0.95),
    )


ARQUIVOS = {
    "logo.svg": logo(),
    "capa.svg": capa(),
    "combo-duplo.svg": svg(200, 200, combo(duplo=True)),
    "combo-bacon.svg": svg(200, 200, combo(bacon=True)),
    "combo-frango.svg": svg(200, 200, combo(recheio="frango")),
    "combo-cheddar.svg": svg(200, 200, combo(cheddar=True)),
    "lanche-classico.svg": svg(200, 200, burger(duplo=True)),
    "lanche-duplo.svg": svg(200, 200, burger(duplo=True, cheddar=True)),
    "lanche-cheddar.svg": svg(200, 200, burger(cheddar=True)),
    "lanche-bacon.svg": svg(200, 200, burger(bacon=True)),
    "fritas-grande.svg": svg(200, 200, fritas()),
    "fritas-media.svg": svg(200, 200, fritas(15, 20, 0.85)),
    "fritas-pequena.svg": svg(200, 200, fritas(30, 40, 0.7)),
    "refri-cola.svg": svg(200, 200, copo()),
    "refri-laranja.svg": svg(200, 200, copo(cor="#F7941D", rotulo="#E2571B")),
    "agua.svg": svg(200, 200, agua()),
    "casquinha-baunilha.svg": svg(200, 200, casquinha("baunilha")),
    "casquinha-chocolate.svg": svg(200, 200, casquinha("chocolate")),
    "casquinha-mista.svg": svg(200, 200, casquinha("mista")),
}

for nome, conteudo in ARQUIVOS.items():
    with open(os.path.join(OUT, nome), "w", encoding="utf8") as f:
        f.write(conteudo)
print(f"{len(ARQUIVOS)} arquivos em public/marca/")
