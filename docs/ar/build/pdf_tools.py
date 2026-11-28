"""Outils PDF pour la génération du cahier des charges arabe.

  python pdf_tools.py toc <pass1.pdf>                 -> JSON {"S01": page, ...}
  python pdf_tools.py merge <cover.pdf> <body.pdf> <out.pdf>
"""
import codecs
import json
import re
import sys

from pypdf import PdfReader, PdfWriter
from pypdf.generic import ByteStringObject, NameObject

MARK = re.compile(r"QQ(S\d+)QQ")


def toc(path: str) -> None:
    reader = PdfReader(path)
    found: dict[str, int] = {}
    for i, page in enumerate(reader.pages):
        text = page.extract_text() or ""
        for m in MARK.finditer(text.replace(" ", "")):
            found.setdefault(m.group(1), i + 1)
    print(json.dumps(found))


def merge(cover: str, body: str, out: str, title: str = "دفتر التحملات — منصة الدكتور الشاهد البوشيخي") -> None:
    writer = PdfWriter()
    writer.append(cover)
    writer.append(body)  # conserve le plan (signets) généré par Chrome
    def pdf_text(s: str) -> ByteStringObject:
        # Chaîne PDF UTF-16BE avec BOM : seul encodage fiable pour l'arabe dans les métadonnées
        return ByteStringObject(codecs.BOM_UTF16_BE + s.encode("utf-16-be"))

    writer._info.get_object().update({
        NameObject("/Title"): pdf_text(title),
        NameObject("/Subject"): pdf_text("Cahier des charges — plateforme numérique (conférences, livres, articles, assistant IA)"),
        NameObject("/Keywords"): pdf_text("الشاهد البوشيخي، دفتر التحملات، منصة رقمية، RAG"),
    })
    writer.page_mode = "/UseOutlines"
    with open(out, "wb") as f:
        writer.write(f)
    print(f"{len(writer.pages)} pages")


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "toc":
        toc(sys.argv[2])
    elif cmd == "merge":
        merge(*sys.argv[2:6])
    else:
        sys.exit(f"commande inconnue : {cmd}")
