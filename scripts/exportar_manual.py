#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Exportador Ejecutivo a Microsoft Word (.docx) usando python-docx
Lee ERS_MANUAL_SISTEMA.md y genera ERS_Menu_Digital.docx con formato editorial profesional
(estilos jerárquicos, tablas con cabeceras oscuras y filas alternadas, recuadros de aviso,
encabezado/pie de página y acta de conformidad lista para firmar).

Uso:
  pip install python-docx
  python scripts/exportar_manual.py
"""

from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

try:
    import docx
except ImportError:
    print("Instalando python-docx...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "python-docx"])
    import docx

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from docx.shared import Inches, Pt, RGBColor

ROOT_DIR = Path(__file__).resolve().parent.parent
SOURCE_MD = ROOT_DIR / "ERS_MANUAL_SISTEMA.md"
OUTPUT_DOCX = ROOT_DIR / "ERS_Menu_Digital.docx"

TOKEN_RE = re.compile(r"(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)")


def parse_markdown_blocks(md_text: str) -> list[dict]:
    lines = md_text.splitlines()
    blocks: list[dict] = []
    i = 0
    n = len(lines)

    while i < n:
        line = lines[i].rstrip()
        stripped = line.strip()

        if not stripped or stripped == "<br>":
            i += 1
            continue

        if re.match(r"^-{3,}$", stripped):
            blocks.append({"type": "hr"})
            i += 1
            continue

        heading_match = re.match(r"^(#{1,4})\s+(.*)$", stripped)
        if heading_match:
            blocks.append(
                {
                    "type": "heading",
                    "level": len(heading_match.group(1)),
                    "text": heading_match.group(2).strip(),
                }
            )
            i += 1
            continue

        if (
            stripped.startswith("|")
            and i + 1 < n
            and re.match(r"^\|\s*[:\-]+", lines[i + 1].strip())
        ):
            headers = [c.strip() for c in stripped.strip("|").split("|")]
            i += 2
            rows = []
            while i < n and lines[i].strip().startswith("|"):
                row_cells = [
                    c.strip() for c in lines[i].strip().strip("|").split("|")
                ]
                rows.append(row_cells)
                i += 1
            blocks.append({"type": "table", "headers": headers, "rows": rows})
            continue

        if stripped.startswith(">"):
            quote_lines = []
            while i < n and lines[i].strip().startswith(">"):
                clean_q = re.sub(r"^>\s?", "", lines[i].strip())
                if clean_q:
                    quote_lines.append(clean_q)
                i += 1
            blocks.append({"type": "quote", "text": "\n".join(quote_lines)})
            continue

        list_match = re.match(r"^(\s*)([-*]|\d+\.)\s+(.*)$", line)
        if list_match:
            items = []
            ordered = list_match.group(2).endswith(".")
            while i < n:
                m = re.match(r"^(\s*)([-*]|\d+\.)\s+(.*)$", lines[i])
                if not m:
                    break
                items.append(m[3].strip())
                i += 1
            blocks.append({"type": "list", "ordered": ordered, "items": items})
            continue

        para_lines = [stripped]
        i += 1
        while i < n:
            nxt = lines[i].strip()
            if (
                not nxt
                or nxt == "<br>"
                or nxt.startswith("#")
                or nxt.startswith("|")
                or nxt.startswith(">")
                or re.match(r"^-{3,}$", nxt)
                or re.match(r"^(\s*)([-*]|\d+\.)\s+", lines[i])
            ):
                break
            para_lines.append(nxt)
            i += 1
        blocks.append({"type": "paragraph", "text": " ".join(para_lines)})

    return blocks


def add_formatted_runs(
    paragraph,
    text: str,
    color_rgb: RGBColor = RGBColor(0x1C, 0x19, 0x17),
    font_size_pt: float = 10.5,
) -> None:
    normalized = text.replace("<br>", "\n")
    parts = TOKEN_RE.split(normalized)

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

        segments = content.split("\n")
        for idx, seg in enumerate(segments):
            if idx > 0:
                paragraph.add_run().add_break()
            if seg:
                run = paragraph.add_run(seg)
                run.bold = bold
                run.italic = italic
                run.font.name = "Consolas" if mono else "Calibri"
                run.font.size = Pt(font_size_pt - 1 if mono else font_size_pt)
                run.font.color.rgb = (
                    RGBColor(0x9A, 0x34, 0x12) if mono else color_rgb
                )


def set_cell_shading(cell, hex_color: str) -> None:
    shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>')
    cell._tc.get_or_add_tcPr().append(shading)


def set_cell_margins(cell, top=100, bottom=100, left=140, right=140) -> None:
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement("w:tcMar")
    for side, val in (("top", top), ("bottom", bottom), ("left", left), ("right", right)):
        node = OxmlElement(f"w:{side}")
        node.set(qn("w:w"), str(val))
        node.set(qn("w:type"), "dxa")
        tcMar.append(node)
    tcPr.append(tcMar)


def set_table_borders(table) -> None:
    tblPr = table._tbl.tblPr
    borders = parse_xml(
        f"""
        <w:tblBorders {nsdecls("w")}>
          <w:top w:val="single" w:sz="6" w:space="0" w:color="D6D3D1"/>
          <w:left w:val="single" w:sz="6" w:space="0" w:color="D6D3D1"/>
          <w:bottom w:val="single" w:sz="6" w:space="0" w:color="D6D3D1"/>
          <w:right w:val="single" w:sz="6" w:space="0" w:color="D6D3D1"/>
          <w:insideH w:val="single" w:sz="4" w:space="0" w:color="E7E5E4"/>
          <w:insideV w:val="single" w:sz="4" w:space="0" w:color="E7E5E4"/>
        </w:tblBorders>
        """
    )
    tblPr.append(borders)


def build_word_document(blocks: list[dict], output_path: Path) -> None:
    doc = Document()

    for section in doc.sections:
        section.top_margin = Inches(0.85)
        section.bottom_margin = Inches(0.85)
        section.left_margin = Inches(0.85)
        section.right_margin = Inches(0.85)

        header_p = section.header.paragraphs[0]
        header_p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        h_run = header_p.add_run(
            "Especificación del Sistema y Manual Operativo · Menú Digital"
        )
        h_run.font.name = "Calibri"
        h_run.font.size = Pt(8.5)
        h_run.font.color.rgb = RGBColor(0x78, 0x71, 0x6C)

    normal_style = doc.styles["Normal"]
    normal_style.font.name = "Calibri"
    normal_style.font.size = Pt(10.5)

    for block in blocks:
        btype = block["type"]

        if btype == "heading":
            lvl = block["level"]
            p = doc.add_heading(level=min(lvl, 4))
            p.paragraph_format.keep_with_next = True
            p.paragraph_format.space_before = Pt({1: 14, 2: 16, 3: 12, 4: 10}[lvl])
            p.paragraph_format.space_after = Pt({1: 6, 2: 6, 3: 4, 4: 3}[lvl])

            colors = {
                1: RGBColor(0x9A, 0x34, 0x12),
                2: RGBColor(0x1C, 0x19, 0x17),
                3: RGBColor(0x44, 0x40, 0x3C),
                4: RGBColor(0xEA, 0x58, 0x0C),
            }
            sizes = {1: 19, 2: 14.5, 3: 12, 4: 11}
            add_formatted_runs(
                p, f"**{block['text']}**", colors[lvl], sizes[lvl]
            )

            if lvl in (1, 2):
                pBdr = parse_xml(
                    f'<w:pBdr {nsdecls("w")}><w:bottom w:val="single" w:sz="8" w:space="4" w:color="FED7AA"/></w:pBdr>'
                )
                p._p.get_or_add_pPr().append(pBdr)

        elif btype == "paragraph":
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(2)
            p.paragraph_format.space_after = Pt(6)
            p.paragraph_format.line_spacing = 1.18
            add_formatted_runs(p, block["text"])

        elif btype == "quote":
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Inches(0.25)
            p.paragraph_format.right_indent = Inches(0.15)
            p.paragraph_format.space_before = Pt(6)
            p.paragraph_format.space_after = Pt(8)
            pPr = p._p.get_or_add_pPr()
            pPr.append(
                parse_xml(
                    f'<w:shd {nsdecls("w")} w:val="clear" w:color="auto" w:fill="FFF7ED"/>'
                )
            )
            pPr.append(
                parse_xml(
                    f'<w:pBdr {nsdecls("w")}><w:left w:val="single" w:sz="18" w:space="10" w:color="EA580C"/></w:pBdr>'
                )
            )
            add_formatted_runs(
                p, block["text"], RGBColor(0x7C, 0x2D, 0x12), 10
            )

        elif btype == "list":
            for idx, item in enumerate(block["items"], start=1):
                p = doc.add_paragraph()
                p.paragraph_format.left_indent = Inches(0.28)
                p.paragraph_format.first_line_indent = Inches(-0.16)
                p.paragraph_format.space_before = Pt(1.5)
                p.paragraph_format.space_after = Pt(4)
                p.paragraph_format.line_spacing = 1.15
                prefix = f"{idx}. " if block["ordered"] else "• "
                add_formatted_runs(p, f"**{prefix}**{item}")

        elif btype == "table":
            cols = len(block["headers"])
            table = doc.add_table(rows=1 + len(block["rows"]), cols=cols)
            table.alignment = WD_TABLE_ALIGNMENT.CENTER
            set_table_borders(table)

            hdr_cells = table.rows[0].cells
            for c_idx, header_text in enumerate(block["headers"]):
                cell = hdr_cells[c_idx]
                set_cell_shading(cell, "292524")
                set_cell_margins(cell, 110, 110, 140, 140)
                p = cell.paragraphs[0]
                p.paragraph_format.space_before = Pt(1)
                p.paragraph_format.space_after = Pt(1)
                add_formatted_runs(
                    p, f"**{header_text}**", RGBColor(0xFF, 0xFF, 0xFF), 10
                )

            for r_idx, row_data in enumerate(block["rows"]):
                row_cells = table.rows[r_idx + 1].cells
                bg = "FAF8F5" if r_idx % 2 == 1 else "FFFFFF"
                for c_idx in range(cols):
                    val = row_data[c_idx] if c_idx < len(row_data) else ""
                    cell = row_cells[c_idx]
                    set_cell_shading(cell, bg)
                    set_cell_margins(cell, 95, 95, 140, 140)
                    p = cell.paragraphs[0]
                    p.paragraph_format.space_before = Pt(1)
                    p.paragraph_format.space_after = Pt(1)
                    add_formatted_runs(
                        p, val, RGBColor(0x1C, 0x19, 0x17), 9.8
                    )

            spacer = doc.add_paragraph()
            spacer.paragraph_format.space_before = Pt(2)
            spacer.paragraph_format.space_after = Pt(4)

    doc.save(str(output_path))


def main() -> None:
    if not SOURCE_MD.exists():
        raise FileNotFoundError(f"No se encontró: {SOURCE_MD}")

    md_text = SOURCE_MD.read_text(encoding="utf-8")
    blocks = parse_markdown_blocks(md_text)
    build_word_document(blocks, OUTPUT_DOCX)
    print(f"[OK] Documento Word generado en: {OUTPUT_DOCX}")


if __name__ == "__main__":
    main()
