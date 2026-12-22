"""Gera os ícones PNG do app sem dependências (só a biblioteca padrão do Python).

Uso: python tools/gerar-icones.py
Desenha a mesma ideia do icons/icon.svg: fundo roxo, anel, lua crescente dourada e estrela.
"""
import math
import struct
import zlib
from pathlib import Path

PASTA = Path(__file__).resolve().parent.parent / "icons"


def png(caminho, w, h, pixels):
    linhas = b"".join(b"\x00" + bytes(pixels[y * w * 4:(y + 1) * w * 4]) for y in range(h))

    def bloco(tipo, dados):
        c = struct.pack(">I", len(dados)) + tipo + dados
        return c + struct.pack(">I", zlib.crc32(tipo + dados) & 0xFFFFFFFF)

    dados = b"\x89PNG\r\n\x1a\n" + bloco(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0))
    dados += bloco(b"IDAT", zlib.compress(linhas, 9)) + bloco(b"IEND", b"")
    caminho.write_bytes(dados)


def mistura(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))


def cor_em(x, y, mascaravel):
    """Cor (r, g, b, a) num ponto, em coordenadas de 0 a 512."""
    if not mascaravel:
        # cantos arredondados (raio 112)
        r = 112
        cx = min(max(x, r), 512 - r)
        cy = min(max(y, r), 512 - r)
        if (x - cx) ** 2 + (y - cy) ** 2 > r * r:
            return (0, 0, 0, 0)
        s = 1.0
    else:
        s = 0.8  # zona segura do ícone adaptável
    # coordenadas do desenho, encolhidas em volta do centro
    u = 256 + (x - 256) / s
    v = 256 + (y - 256) / s
    cor = mistura((42, 26, 94), (13, 10, 34), y / 512)

    d = math.hypot(u - 256, v - 256)
    if abs(d - 150) < 3:
        cor = mistura(cor, (242, 196, 109), 0.35)

    # lua crescente: disco menos outro disco deslocado
    if math.hypot(u - 250, v - 262) < 132 and math.hypot(u - 318, v - 212) > 112:
        t = ((u - 130) + (v - 130)) / 520
        cor = mistura((247, 213, 139), (231, 154, 93), max(0, min(1, t)))

    # estrela de quatro pontas
    ex, ey = abs(u - 338), abs(v - 178)
    if (ex / 30) ** 0.6 + (ey / 30) ** 0.6 < 1:
        cor = (255, 255, 255)

    for (px, py, pr) in ((150, 130, 5), (400, 380, 4), (120, 370, 3)):
        if math.hypot(u - px, v - py) < pr:
            cor = (255, 255, 255)
    return (*cor, 255)


def gerar(tamanho, nome, mascaravel=False, amostras=3):
    px = []
    passo = 512 / tamanho
    for j in range(tamanho):
        for i in range(tamanho):
            acc = [0.0, 0.0, 0.0, 0.0]
            for sj in range(amostras):
                for si in range(amostras):
                    x = (i + (si + 0.5) / amostras) * passo
                    y = (j + (sj + 0.5) / amostras) * passo
                    r, g, b, a = cor_em(x, y, mascaravel)
                    acc[0] += r * a
                    acc[1] += g * a
                    acc[2] += b * a
                    acc[3] += a
            n = amostras * amostras
            a = acc[3] / n
            if a > 0:
                px += [round(acc[0] / acc[3]), round(acc[1] / acc[3]), round(acc[2] / acc[3]), round(a)]
            else:
                px += [0, 0, 0, 0]
    png(PASTA / nome, tamanho, tamanho, px)
    print("gerado", nome)


if __name__ == "__main__":
    gerar(192, "icon-192.png")
    gerar(512, "icon-512.png", amostras=2)
    gerar(512, "icon-512-maskable.png", mascaravel=True, amostras=2)
