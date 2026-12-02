#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Exportador Ejecutivo de Documentación (Markdown -> Word .docx y HTML imprimible a .pdf)
Convierte ERS_MANUAL_SISTEMA.md en:
  1. ERS_MANUAL_SISTEMA.docx (Documento Microsoft Word nativo — sin requerir librerías externas)
  2. ERS_MANUAL_SISTEMA_IMPRIMIBLE.html (Listo para abrir en navegador y Guardar como PDF limpio)

Uso:
  python scripts/exportar_manual.py
"""

from __future__ import annotations

import html
import re
import zipfile
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
SOURCE_MD = ROOT_DIR / "ERS_MANUAL_SISTEMA.md"
OUTPUT_DOCX = ROOT_DIR / "ERS_MANUAL_SISTEMA.docx"
OUTPUT_HTML = ROOT_DIR / "ERS_MANUAL_SISTEMA_IMPRIMIBLE.html"


# ---------------------------------------------------------------------------
# 1. PARSER LIGERO DE MARKDOWN ESTRUCTURADO
# ---------------------------------------------------------------------------
def parse_markdown_blocks(md_text: str) -> list[dict]:
    lines = md_text.splitlines()
    blocks: list[dict] = []
    i = 0
    n = len(lines)

    while i < n:
        line = lines[i].rstrip()
        stripped = line.strip()

        if not stripped:
            i += 1
            continue

        # Regla horizontal
        if re.match(r"^-{3,}$", stripped):
            blocks.append({"type": "hr"})
            i += 1
            continue

        # Encabezados
        heading_match = re.match(r"^(#{1,4})\s+(.*)$", stripped)
        if heading_match:
            level = len(heading_match.group(1))
            blocks.append({"type": "heading", "level": level, "text": heading_match.group(2).strip()})
            i += 1
            continue

        # Tablas Markdown
        if stripped.startswith("|") and i + 1 < n and re.match(r"^\|\s*[:\-]+", lines[i + 1].strip()):
            headers = [cell.strip() for cell in stripped.strip("|").split("|")]
            i += 2  # Saltar fila separadora
            rows = []
            while i < n and lines[i].strip().startswith("|"):
                row_cells = [cell.strip() for cell in lines[i].strip().strip("|").split("|")]
                rows.append(row_cells)
                i += 1
            blocks.append({"type": "table", "headers": headers, "rows": rows})
            continue

        # Citas / Notas destacadas (>)
        if stripped.startswith(">"):
            quote_lines = []
            while i < n and lines[i].strip().startswith(">"):
                clean_q = re.sub(r"^>\s?", "", lines[i].strip())
                if clean_q:
                    quote_lines.append(clean_q)
                i += 1
            blocks.append({"type": "quote", "text": " ".join(quote_lines)})
            continue

        # Listas con viñetas o numeradas
        list_match = re.match(r"^(\s*)([-*]|\d+\.)\s+(.*)$", line)
        if list_match:
            items = []
            ordered = list_match.group(2).endswith(".")
            while i < n:
                m = re.match(r"^(\s*)([-*]|\d+\.)\s+(.*)$", lines[i])
                if not m:
                    break
                items.append(m.group(3).strip())
                i += 1
            blocks.append({"type": "list", "ordered": ordered, "items": items})
            continue

        # Párrafo estándar
        para_lines = [stripped]
        i += 1
        while i < n:
            nxt = lines[i].strip()
            if (
                not nxt
                or nxt.startswith("#")
                or nxt.startswith("|")
                or nxt.startswith(">")
                or re.match(r"^-{3,}$", nxt)
                or re.match(r"^([-*]|\d+\.)\s+", nxt)
            ):
                break
            para_lines.append(nxt)
            i += 1
        blocks.append({"type": "paragraph", "text": " ".join(para_lines)})

    return blocks


# ---------------------------------------------------------------------------
# 2. GENERADOR NATIVO DE WORD (.DOCX) VÍA OPENXML (CERO DEPENDENCIAS EXTERNAS)
# ---------------------------------------------------------------------------
TOKEN_RE = re.compile(r"(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)")


def xml_escape(text: str) -> str:
    return (
        text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
    )


def build_runs_xml(text: str, default_color: str = "1C1917", size_half_pts: int = 22) -> str:
    text = text.replace("<br>", "\n")
    parts = TOKEN_RE.split(text)
    runs_xml = []

    for part in parts:
        if not part:
            continue
        bold = False
        italic = False
        mono = False
        content = part

        if part.startswith("**") and part.endswith("**"):
            bold = True
            content = part[2:-2]
        elif part.startswith("*") and part.endswith("*"):
            italic = True
            content = part[1:-1]
        elif part.startswith("`") and part.endswith("`"):
            mono = True
            content = part[1:-1]

        rpr = [
            f'<w:rFonts w:ascii="{"Consolas" if mono else "Calibri"}" w:hAnsi="{"Consolas" if mono else "Calibri"}"/>',
            f'<w:color w:val="{default_color}"/>',
            f'<w:sz w:val="{size_half_pts - 2 if mono else size_half_pts}"/>',
        ]
        if bold:
            rpr.append("<w:b/>")
        if italic:
            rpr.append("<w:i/>")

        lines = content.split("\n")
        inner = []
        for idx, seg in enumerate(lines):
            if idx > 0:
                inner.append("<w:br/>")
            inner.append(f'<w:t xml:space="preserve">{xml_escape(seg)}</w:t>')

        runs_xml.append(f"<w:r><w:rPr>{''.join(rpr)}</w:rPr>{''.join(inner)}</w:r>")

    return "".join(runs_xml)


def generate_docx(blocks: list[dict], output_path: Path) -> None:
    body_parts = []

    for block in blocks:
        btype = block["type"]

        if btype == "heading":
            lvl = block["level"]
            sizes = {1: 36, 2: 28, 3: 24, 4: 22}
            colors = {1: "9A3412", 2: "1C1917", 3: "44403C", 4: "EA580C"}
            before = {1: 240, 2: 280, 3: 200, 4: 160}[lvl]
            after = {1: 120, 2: 120, 3: 80, 4: 60}[lvl]
            border = (
                '<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="4" w:color="FED7AA"/></w:pBdr>'
                if lvl in (1, 2)
                else ""
            )
            runs = build_runs_xml(f"**{block['text']}**", colors[lvl], sizes[lvl])
            body_parts.append(
                f'<w:p><w:pPr><w:keepNext/><w:spacing w:before="{before}" w:after="{after}"/>{border}</w:pPr>{runs}</w:p>'
            )

        elif btype == "paragraph":
            runs = build_runs_xml(block["text"], "1C1917", 22)
            body_parts.append(
                f'<w:p><w:pPr><w:spacing w:before="60" w:after="120" w:line="276" w:lineRule="auto"/></w:pPr>{runs}</w:p>'
            )

        elif btype == "quote":
            runs = build_runs_xml(block["text"], "7C2D12", 21)
            body_parts.append(
                '<w:p><w:pPr>'
                '<w:ind w:left="360" w:right="240"/>'
                '<w:shd w:val="clear" w:color="auto" w:fill="FFF7ED"/>'
                '<w:pBdr><w:left w:val="single" w:sz="18" w:space="12" w:color="EA580C"/></w:pBdr>'
                '<w:spacing w:before="120" w:after="140" w:line="264" w:lineRule="auto"/>'
                f'</w:pPr>{runs}</w:p>'
            )

        elif btype == "list":
            for idx, item in enumerate(block["items"], start=1):
                prefix = f"{idx}. " if block["ordered"] else "• "
                runs = build_runs_xml(f"**{prefix}**{item}", "1C1917", 22)
                body_parts.append(
                    f'<w:p><w:pPr><w:ind w:left="360" w:hanging="220"/><w:spacing w:before="40" w:after="80" w:line="264" w:lineRule="auto"/></w:pPr>{runs}</w:p>'
                )

        elif btype == "table":
            rows_xml = []
            # Header row
            h_cells = []
            for h in block["headers"]:
                h_runs = build_runs_xml(f"**{h}**", "FFFFFF", 21)
                h_cells.append(
                    '<w:tc><w:tcPr><w:shd w:val="clear" w:color="auto" w:fill="292524"/>'
                    '<w:tcMar><w:top w:w="100" w:type="dxa"/><w:bottom w:w="100" w:type="dxa"/>'
                    '<w:left w:w="140" w:type="dxa"/><w:right w:w="140" w:type="dxa"/></w:tcMar></w:tcPr>'
                    f'<w:p><w:pPr><w:spacing w:before="20" w:after="20"/></w:pPr>{h_runs}</w:p></w:tc>'
                )
            rows_xml.append(f"<w:tr><w:trPr><w:tblHeader/></w:trPr>{''.join(h_cells)}</w:tr>")

            # Data rows
            for r_idx, row in enumerate(block["rows"]):
                fill = "FAF8F5" if r_idx % 2 == 1 else "FFFFFF"
                d_cells = []
                for cell in row:
                    c_runs = build_runs_xml(cell, "1C1917", 20)
                    d_cells.append(
                        f'<w:tc><w:tcPr><w:shd w:val="clear" w:color="auto" w:fill="{fill}"/>'
                        '<w:tcMar><w:top w:w="90" w:type="dxa"/><w:bottom w:w="90" w:type="dxa"/>'
                        '<w:left w:w="140" w:type="dxa"/><w:right w:w="140" w:type="dxa"/></w:tcMar></w:tcPr>'
                        f'<w:p><w:pPr><w:spacing w:before="20" w:after="20"/></w:pPr>{c_runs}</w:p></w:tc>'
                    )
                rows_xml.append(f"<w:tr>{''.join(d_cells)}</w:tr>")

            body_parts.append(
                '<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/>'
                '<w:tblBorders>'
                '<w:top w:val="single" w:sz="6" w:space="0" w:color="D6D3D1"/>'
                '<w:left w:val="single" w:sz="6" w:space="0" w:color="D6D3D1"/>'
                '<w:bottom w:val="single" w:sz="6" w:space="0" w:color="D6D3D1"/>'
                '<w:right w:val="single" w:sz="6" w:space="0" w:color="D6D3D1"/>'
                '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="E7E5E4"/>'
                '<w:insideV w:val="single" w:sz="4" w:space="0" w:color="E7E5E4"/>'
                '</w:tblBorders></w:tblPr>'
                f"{''.join(rows_xml)}</w:tbl>"
                '<w:p><w:pPr><w:spacing w:before="60" w:after="60"/></w:pPr></w:p>'
            )

    document_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
        f"<w:body>{''.join(body_parts)}"
        '<w:sectPr>'
        '<w:pgSz w:w="12240" w:h="15840"/>'
        '<w:pgMar w:top="1260" w:right="1260" w:bottom="1260" w:left="1260"/>'
        '</w:sectPr></w:body></w:document>'
    )

    content_types_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        '<Default Extension="xml" ContentType="application/xml"/>'
        '<Override PartName="/word/document.xml" '
        'ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
        '</Types>'
    )

    rels_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" '
        'Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" '
        'Target="word/document.xml"/>'
        '</Relationships>'
    )

    with zipfile.ZipFile(output_path, "w", zipfile.ZIP_DEFLATED) as docx:
        docx.writestr("[Content_Types].xml", content_types_xml)
        docx.writestr("_rels/.rels", rels_xml)
        docx.writestr("word/document.xml", document_xml)


# ---------------------------------------------------------------------------
# 3. GENERADOR DE HTML IMPRIMIBLE A PDF EJECUTIVO
# ---------------------------------------------------------------------------
def format_inline_html(text: str) -> str:
    sentinel_br = "__BR_TAG__"
    text = text.replace("<br>", sentinel_br)
    escaped = html.escape(text)
    escaped = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", escaped)
    escaped = re.sub(r"\*([^*]+)\*", r"<em>\1</em>", escaped)
    escaped = re.sub(r"`([^`]+)`", r"<code>\1</code>", escaped)
    return escaped.replace(sentinel_br, "<br>")


def generate_printable_html(blocks: list[dict], output_path: Path) -> None:
    parts = []
    for block in blocks:
        btype = block["type"]
        if btype == "heading":
            lvl = block["level"]
            parts.append(f"<h{lvl}>{format_inline_html(block['text'])}</h{lvl}>")
        elif btype == "paragraph":
            parts.append(f"<p>{format_inline_html(block['text'])}</p>")
        elif btype == "quote":
            parts.append(f"<blockquote>{format_inline_html(block['text'])}</blockquote>")
        elif btype == "hr":
            parts.append("<hr />")
        elif btype == "list":
            tag = "ol" if block["ordered"] else "ul"
            li = "".join(f"<li>{format_inline_html(it)}</li>" for it in block["items"])
            parts.append(f"<{tag}>{li}</{tag}>")
        elif btype == "table":
            ths = "".join(f"<th>{format_inline_html(h)}</th>" for h in block["headers"])
            trs = []
            for row in block["rows"]:
                tds = "".join(f"<td>{format_inline_html(c)}</td>" for c in row)
                trs.append(f"<tr>{tds}</tr>")
            parts.append(f"<table><thead><tr>{ths}</tr></thead><tbody>{''.join(trs)}</tbody></table>")

    html_doc = f"""<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Especificación del Sistema y Manual Operativo</title>
  <style>
    @page {{
      size: letter;
      margin: 20mm 18mm;
    }}
    body {{
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      color: #1c1917;
      background: #faf8f5;
      margin: 0;
      padding: 32px 16px;
      line-height: 1.62;
      font-size: 14px;
    }}
    .sheet {{
      max-width: 820px;
      margin: 0 auto;
      background: #ffffff;
      padding: 48px 56px;
      border-radius: 16px;
      box-shadow: 0 10px 30px rgba(28, 25, 23, 0.07);
    }}
    h1 {{
      font-size: 26px;
      color: #9a3412;
      margin: 0 0 6px;
      letter-spacing: -0.02em;
    }}
    h2 {{
      font-size: 19px;
      color: #1c1917;
      margin-top: 30px;
      padding-bottom: 6px;
      border-bottom: 2px solid #fed7aa;
      break-after: avoid;
    }}
    h3 {{
      font-size: 15.5px;
      color: #44403c;
      margin-top: 22px;
      break-after: avoid;
    }}
    h4 {{
      font-size: 14px;
      color: #ea580c;
      margin-top: 18px;
      margin-bottom: 6px;
      break-after: avoid;
    }}
    p, li {{
      color: #292524;
    }}
    ul, ol {{
      padding-left: 22px;
    }}
    li {{
      margin-bottom: 6px;
    }}
    code {{
      font-family: Consolas, monospace;
      font-size: 12.5px;
      background: #f5f5f4;
      padding: 2px 6px;
      border-radius: 5px;
      color: #9a3412;
    }}
    blockquote {{
      margin: 16px 0;
      padding: 12px 16px;
      background: #fff7ed;
      border-left: 4px solid #ea580c;
      border-radius: 0 10px 10px 0;
      color: #7c2d12;
      break-inside: avoid;
    }}
    table {{
      width: 100%;
      border-collapse: collapse;
      margin: 16px 0 22px;
      font-size: 13px;
      break-inside: avoid;
    }}
    th {{
      background: #292524;
      color: #ffffff;
      text-align: left;
      padding: 10px 12px;
      font-weight: 600;
    }}
    td {{
      padding: 9px 12px;
      border-bottom: 1px solid #e7e5e4;
      vertical-align: top;
    }}
    tbody tr:nth-child(even) td {{
      background: #faf8f5;
    }}
    hr {{
      border: 0;
      border-top: 1px solid #e7e5e4;
      margin: 24px 0;
    }}
    .print-bar {{
      max-width: 820px;
      margin: 0 auto 16px;
      display: flex;
      justify-content: flex-end;
    }}
    .print-btn {{
      background: #ea580c;
      color: #ffffff;
      border: 0;
      padding: 10px 18px;
      border-radius: 10px;
      font-weight: 600;
      cursor: pointer;
      font-size: 13px;
    }}
    @media print {{
      body {{ background: #ffffff; padding: 0; }}
      .sheet {{ box-shadow: none; padding: 0; max-width: none; }}
      .print-bar {{ display: none; }}
    }}
  </style>
</head>
<body>
  <div class="print-bar">
    <button class="print-btn" onclick="window.print()">Imprimir / Guardar como PDF</button>
  </div>
  <main class="sheet">
    {''.join(parts)}
  </main>
</body>
</html>
"""
    output_path.write_text(html_doc, encoding="utf-8")


def main() -> None:
    if not SOURCE_MD.exists():
        raise FileNotFoundError(f"No se encontró el archivo fuente: {SOURCE_MD}")

    md_text = SOURCE_MD.read_text(encoding="utf-8")
    blocks = parse_markdown_blocks(md_text)

    generate_docx(blocks, OUTPUT_DOCX)
    generate_printable_html(blocks, OUTPUT_HTML)

    print(f"[OK] Word (.docx) generado en: {OUTPUT_DOCX}")
    print(f"[OK] HTML imprimible a PDF generado en: {OUTPUT_HTML}")


if __name__ == "__main__":
    main()
