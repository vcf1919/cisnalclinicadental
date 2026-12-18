# Muestreo de los colores de marca a partir de las fotos reales de la clínica.
# Uso: python3 herramientas/muestrear-colores.py assets/raw
# Calcula la mediana de cada zona (excluyendo el logo que hay dentro de algunas).
import sys
from statistics import median
from PIL import Image

raw = sys.argv[1] if len(sys.argv) > 1 else "assets/raw"


def med(file, box, exclude=None):
    im = Image.open(f"{raw}/{file}").convert("RGB")
    px = []
    for x in range(box[0], box[2]):
        for y in range(box[1], box[3]):
            if exclude and exclude[0] <= x < exclude[2] and exclude[1] <= y < exclude[3]:
                continue
            px.append(im.getpixel((x, y)))
    return "#%02X%02X%02X" % tuple(int(median(p[i] for p in px)) for i in range(3))


# Pantalla del gabinete: esquina superior izquierda en (560, 110) de gabinete.jpg
SX, SY = 560, 110
def screen(b, e=None):
    return (SX + b[0], SY + b[1], SX + b[2], SY + b[3]), (e and (SX + e[0], SY + e[1], SX + e[2], SY + e[3]))

zonas = {
    "Fachada · pared antracita": ("fachada.jpg", (178, 338, 391, 462), None),
    "Pantalla · azul cielo pálido": ("gabinete.jpg", *screen((30, 30, 340, 170), (50, 140, 120, 210))),
    "Pantalla · azul acero": ("gabinete.jpg", *screen((35, 222, 178, 330), (70, 225, 150, 320))),
    "Pantalla · azul marino": ("gabinete.jpg", *screen((185, 195, 345, 320), (235, 195, 330, 285))),
    "Sillón · topo": ("gabinete.jpg", (550, 810, 620, 910), None),
    "Recepción · pared gris piedra": ("recepcion.jpg", (330, 600, 480, 700), None),
}
for nombre, (f, box, ex) in zonas.items():
    print(f"{nombre:34s} {med(f, box, ex)}")

logo = Image.open(f"{raw}/logo-instagram.jpg").convert("RGB")
trazo = [p for p in logo.getdata() if sum(p) / 3 < 140]
print(f"{'Logo (Instagram) · trazo':34s} " + "#%02X%02X%02X" % tuple(int(median(p[i] for p in trazo)) for i in range(3)))
