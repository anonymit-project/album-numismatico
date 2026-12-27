#!/usr/bin/env python3
"""Busca anversos casi iguales dentro de cada emisor y valor (D-051).

Entrada: JSON (lista) con issuer, value, design, side, description, storage_uri, sha.
Salida: parejas en casillas distintas con fotos parecidas y casillas compartidas con
fotos distintas, ordenadas, más una lámina por cada grupo de parejas.
No decide ni cambia datos: cada pareja la confirma una persona.

    python3 scripts/compare_faces.py faces.json --cache DIR --out DIR

Necesita Pillow y numpy.
"""
import argparse, hashlib, io, itertools, json, os, time, urllib.request
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

SIZE = 128
ANGLES = (-6, -4, -2, 0, 2, 4, 6)
SHIFTS = range(-3, 4)


def fetch(url, cache):
    path = os.path.join(cache, hashlib.sha256(url.encode()).hexdigest())
    if not os.path.exists(path):
        request = urllib.request.Request(url, headers={"User-Agent": "catalogue-face-check"})
        with urllib.request.urlopen(request, timeout=60) as response:
            data = response.read()
        with open(path, "wb") as handle:
            handle.write(data)
        time.sleep(0.5)
    return path


def coin(path):
    """Recorta la moneda del fondo claro y la devuelve cuadrada en gris."""
    image = Image.open(path)
    if image.mode in ("RGBA", "LA", "P"):
        image = image.convert("RGBA")
        image = Image.alpha_composite(Image.new("RGBA", image.size, "white"), image)
    image = image.convert("L")
    background = np.median([image.getpixel((0, 0)), image.getpixel((image.width - 1, 0)),
                            image.getpixel((0, image.height - 1))])
    ink = np.abs(np.asarray(image, np.int16) - background) > 18
    # Solo filas y columnas con bastante moneda: así un rótulo bajo la foto no descuadra el recorte.
    rows = np.flatnonzero(ink.sum(1) > image.width * 0.3)
    cols = np.flatnonzero(ink.sum(0) > image.height * 0.3)
    box = (cols[0], rows[0], cols[-1] + 1, rows[-1] + 1) if len(rows) and len(cols) else (0, 0, *image.size)
    return image.crop(box).resize((SIZE, SIZE), Image.LANCZOS)


def edges(image):
    gray = np.asarray(image.filter(ImageFilter.GaussianBlur(1)), np.float32)
    gy, gx = np.gradient(gray)
    # Orientación del relieve con ángulo doble: apenas cambia con la luz o el contraste de la foto.
    magnitude = np.hypot(gx, gy)
    weight = magnitude / (magnitude ** 2 + 16.0)
    return np.stack([(gx * gx - gy * gy) * weight, 2 * gx * gy * weight])


# El aro exterior (estrellas en 1 y 2 €) es común a todas y no distingue caras.
yy, xx = np.mgrid[0:SIZE, 0:SIZE]
MASK = np.hypot(xx - SIZE / 2 + 0.5, yy - SIZE / 2 + 0.5) < SIZE * 0.36


def normal(field):
    """Vector unitario de la zona central del campo de orientaciones."""
    values = field[:, MASK].ravel()
    values = values - values.mean()
    return values / (np.linalg.norm(values) + 1e-9)


def variants(image):
    """Vector del original y de sus pequeños giros y desplazamientos."""
    rows = []
    for angle in ANGLES:
        field = edges(image.rotate(angle, Image.BILINEAR, fillcolor=255))
        for dx, dy in itertools.product(SHIFTS, SHIFTS):
            rows.append(normal(np.roll(field, (dy, dx), (1, 2))))
    return np.stack(rows)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("faces")
    parser.add_argument("--cache", default=".importer-cache/faces")
    parser.add_argument("--out", default=".importer-cache/face-report")
    parser.add_argument("--threshold", type=float, default=0.28)
    args = parser.parse_args()
    os.makedirs(args.cache, exist_ok=True)
    os.makedirs(args.out, exist_ok=True)

    faces, failed = [], []
    for face in json.load(open(args.faces, encoding="utf-8")):
        try:
            face["image"] = coin(fetch(face["storage_uri"], args.cache))
            face["vector"] = normal(edges(face["image"]))
            faces.append(face)
        except OSError as error:
            failed.append((face["issuer"], face["value"], face["storage_uri"], str(error)))

    groups = {}
    for face in faces:
        groups.setdefault((face["issuer"], face["value"]), []).append(face)

    pairs = []
    for key, group in sorted(groups.items()):
        cache = {}
        for (i, a), (j, b) in itertools.combinations(enumerate(group), 2):
            if i not in cache:
                cache[i] = variants(a["image"])
            score = float((cache[i] @ b["vector"]).max())
            shared = a["side"] == b["side"]
            if (not shared and score >= args.threshold) or (shared and a["sha"] != b["sha"]):
                pairs.append({"score": round(score, 3), "shared": shared, "issuer": key[0], "value": key[1], "a": a, "b": b})
    pairs.sort(key=lambda p: (p["shared"], -p["score"]))

    for number in range(0, len(pairs), 8):
        sheet = Image.new("L", (1040, 8 * 270), 255)
        draw = ImageDraw.Draw(sheet)
        for row, pair in enumerate(pairs[number:number + 8]):
            top = row * 270
            draw.text((4, top + 2), f"#{number + row} {pair['issuer']} {pair['value']} score={pair['score']} shared={pair['shared']}", fill=0)
            for column, face in enumerate((pair["a"], pair["b"])):
                picture = ImageOps.contain(Image.open(fetch(face["storage_uri"], args.cache)).convert("RGBA"), (250, 250))
                sheet.paste(picture.convert("L"), (column * 520 + 4, top + 16), picture)
                draw.text((column * 520 + 260, top + 40), (face["description"] or "")[:40], fill=0)
        sheet.save(os.path.join(args.out, f"pairs-{number // 8:02}.png"))

    report = [{**{k: p[k] for k in ("score", "shared", "issuer", "value")},
               **{side: {k: p[side].get(k) for k in ("design", "description", "storage_uri", "year")} for side in ("a", "b")}}
              for p in pairs]
    with open(os.path.join(args.out, "pairs.json"), "w", encoding="utf-8") as handle:
        json.dump(report, handle, ensure_ascii=False, indent=1)
    print(f"caras={len(faces)} fallidas={len(failed)} parejas={len(pairs)}")
    for line in failed:
        print("sin foto:", *line)


if __name__ == "__main__":
    main()
