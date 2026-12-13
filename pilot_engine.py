#!/usr/bin/env python3
"""
Level 2 Pilot Engine (Queue 1) for ООО «ПРАНА» (prana-org.pro)
Zero third-party dependencies — pure Python 3 stdlib + pdftotext.

Subcommands:
  parse-vor <pdf_path>
  match <archive_index_json> <payload_json>
  generate-excel <template_xlsx> <payload_json> <out_xlsx>
  generate-word <templates_dir> <payload_json> <out_zip_or_docx> [act_num]
  parse-filename <filename> [category]
"""

import sys
import os
import re
import json
import zipfile
import subprocess
import datetime
import xml.etree.ElementTree as ET
from pathlib import Path

MONTHS_RU = [
    "", "января", "февраля", "марта", "апреля", "мая", "июня",
    "июля", "августа", "сентября", "октября", "ноября", "декабря"
]


def fmt_ru_date_short(iso_str: str) -> str:
    if not iso_str:
        return ""
    m = re.match(r"^(\d{4})-(\d{2})-(\d{2})$", str(iso_str).strip())
    if not m:
        return str(iso_str)
    return f"{m.group(3)}.{m.group(2)}.{m.group(1)}"


def fmt_ru_date_long(iso_str: str) -> str:
    m = re.match(r"^(\d{4})-(\d{2})-(\d{2})$", str(iso_str or "").strip())
    if not m:
        return str(iso_str or "")
    y, mo, d = int(m.group(1)), int(m.group(2)), int(m.group(3))
    if 1 <= mo <= 12:
        return f"{d:02d} {MONTHS_RU[mo]} {y} г."
    return fmt_ru_date_short(iso_str)


def parse_dmy(s: str):
    if not s:
        return None
    s = s.strip()
    m = re.match(r"^(\d{2})\.(\d{2})\.(\d{4})$", s)
    if m:
        return f"{m.group(3)}-{m.group(2)}-{m.group(1)}"
    m = re.match(r"^(\d{2})\.(\d{2})\.(\d{2})$", s)
    if m:
        return f"20{m.group(3)}-{m.group(2)}-{m.group(1)}"
    m = re.match(r"^(\d{2})\.(\d{4})$", s)
    if m:
        return f"{m.group(2)}-{m.group(1)}-15"
    m = re.match(r"^(\d{4})$", s)
    if m:
        return f"{m.group(1)}-01-15"
    return None


def classify_archive_entry(rel_path: str, extra_cat: str = ""):
    norm = rel_path.replace("\\", "/").strip("/")
    name = norm.rsplit("/", 1)[-1]
    lower = norm.lower()

    if name.lower() in ("thumbs.db", ".ds_store"):
        return None

    parts = norm.split("/")
    category = extra_cat or (parts[0] if len(parts) > 1 else "Загруженные")

    # Kind: cert vs passport
    is_cert = any(k in lower for k in ["газсерт", "серт", "еаэс", "росс", "деклар", "свидетельст"])
    kind = "cert" if is_cert else "passport"

    # Material type
    mat_type = "other"
    if "трубы пэ" in lower or ("пэ" in lower and "труб" in lower) or (category.startswith("1.") and "труб" in category.lower()):
        mat_type = "pipe_pe"
    elif "стальн" in lower or "ст.57" in lower or "10704" in lower:
        mat_type = "pipe_steel"
    elif "кабел" in lower or "пувнг" in lower:
        mat_type = "cable"
    elif "грпш" in lower or "рднк" in lower:
        mat_type = "grpsh"
    elif "лент" in lower or "лсг" in lower:
        mat_type = "tape"
    elif "электрод" in lower or "lb-52" in lower:
        mat_type = "electrodes"
    elif "седел" in lower or "седлов" in lower:
        mat_type = "saddle_pe"
    elif "тройник" in lower:
        mat_type = "tee_pe"
    elif "отвод" in lower:
        mat_type = "elbow_pe"
    elif "муфт" in lower:
        mat_type = "coupling_pe"
    elif "заглушк" in lower:
        mat_type = "cap_pe"
    elif "переход" in lower:
        mat_type = "reducer_pe"
    elif "головн" in lower:
        mat_type = "head_pe"
    elif "фитинг" in lower:
        mat_type = "fittings_pe"

    # Manufacturer
    manufacturer = ""
    for mfg in ["Полипластик", "Elofit", "GF", "FOX", "OLFUSE", "ИММИД", "Эльтон"]:
        if mfg.lower() in lower:
            manufacturer = mfg
            break

    # Diameters
    diams = []
    for dm in re.finditer(r"(?:Д|D|Ø|∅|Ду)\s*(\d{2,3}(?:[хx×]\d{2,3})?)", name, re.IGNORECASE):
        val = dm.group(1).replace("х", "x").replace("×", "x")
        if val not in diams:
            diams.append(val)
    if not diams:
        for dm in re.finditer(r"\b(32|57|63|90|110|159|160|225|250|315)(?:[хx×](\d{2,3}))?\b", name):
            val = dm.group(1) + (f"x{dm.group(2)}" if dm.group(2) else "")
            if val not in diams:
                diams.append(val)

    # Certificate number & validity period
    cert_from, cert_to, batch_date = "", "", ""
    m_range = re.search(r"[сc]\s*(\d{2}\.\d{2}\.\d{4})\s*по\s*(\d{2}\.\d{2}\.\d{4})", name, re.IGNORECASE)
    if m_range:
        cert_from = parse_dmy(m_range.group(1)) or ""
        cert_to = parse_dmy(m_range.group(2)) or ""

    number = ""
    m_gs = re.search(r"ГАЗСЕРТ\s*(?:серт\.?\s*)?(\d{2,5})", name, re.IGNORECASE)
    if m_gs:
        num_short = m_gs.group(1)
        # Map known GAZSERT short numbers to full registry numbers from ИСХОДНИК
        known_full = {
            "397": ("ЮАЧ1.RU.1406.Н.00397", "2025-03-14", "2027-07-16"),
            "314": ("ЮАЧ1.RU.1406.Н.00314", "2024-06-15", "2027-06-14"),
            "210": ("ЮАЧ1.RU.1406.H.00210", "2022-12-29", "2025-12-28"),
            "211": ("ЮАЧ1.RU.1406.H.00211", "2022-12-30", "2025-12-29"),
            "466": ("ЮАЧ1.RU.1406.Н.00466", "2025-12-29", "2028-12-28"),
            "256": ("ЮАЧ1.RU.1406.H.00256", "2023-09-18", "2026-09-17"),
            "270": ("ЮАЧ1.RU.1406.H.00270", "2023-12-22", "2026-12-21"),
            "392": ("ЮАЧ1.RU.1406.Н.00392", "2025-02-28", "2026-12-21"),
            "486": ("ЮАЧ1.RU.1406.Н.00486", "2026-05-08", "2029-05-07"),
            "487": ("ЮАЧ1.RU.1406.Н.00487", "2026-05-19", "2029-05-18"),
        }
        if num_short in known_full:
            number, kf, kt = known_full[num_short]
            cert_from = cert_from or kf
            cert_to = cert_to or kt
        else:
            number = f"ГАЗСЕРТ №{num_short}"
    else:
        number = re.sub(r"\.(pdf|jpg|jpeg|png)$", "", name, flags=re.IGNORECASE)

    if kind == "passport":
        m_d = re.search(r"(\d{2}\.\d{2}\.\d{4})", name)
        if m_d:
            batch_date = parse_dmy(m_d.group(1)) or ""
        else:
            m_d2 = re.search(r"(\d{2}\.\d{2}\.\d{2})(?!\d)", name)
            if m_d2:
                batch_date = parse_dmy(m_d2.group(1)) or ""
            else:
                m_my = re.search(r"\b(\d{2}\.\d{4})\b", name)
                if m_my:
                    batch_date = parse_dmy(m_my.group(1)) or ""
                else:
                    m_y = re.search(r"\b(202[2-9])\b", norm)
                    if m_y:
                        batch_date = f"{m_y.group(1)}-01-15"

    return {
        "name": name,
        "path": norm,
        "category": category,
        "kind": kind,
        "materialType": mat_type,
        "diameters": diams,
        "manufacturer": manufacturer,
        "number": number,
        "from": cert_from,
        "to": cert_to,
        "batchDate": batch_date,
    }


def cmd_parse_vor(pdf_path: str):
    r = subprocess.run(["pdftotext", "-layout", pdf_path, "-"], capture_output=True)
    if r.returncode != 0:
        raise RuntimeError(f"pdftotext failed: {r.stderr.decode('utf-8', errors='replace')}")
    text = r.stdout.decode("utf-8", errors="replace")
    lines = [l.rstrip() for l in text.splitlines()]
    full_compact = re.sub(r"\s+", " ", text)

    # Extract stamp metadata
    m_code = re.search(r"\b(\d+/\d+/\d+[_-]\d{6,10}-[А-ЯA-Z]+)\b", text)
    code = m_code.group(1) if m_code else ""
    pressure = "ВД" if "высокого давления" in full_compact.lower() else ("НД" if "низкого давления" in full_compact.lower() else "")

    m_cust = re.search(r"Заказчик:\s*([^\n]+)", text)
    customer = m_cust.group(1).strip() if m_cust else ""
    m_app = re.search(r"Заявитель:\s*([^.\n]+)", full_compact)
    applicant = m_app.group(1).strip() if m_app else ""

    # Detect dynamic column X positions from table header ("№ п/п ... Ед. изм. ... Кол-во")
    col_num_x, col_name_x, col_unit_x, col_qty_x, col_note_x = 26, 36, 114, 125, 140
    for l in lines[:12]:
        if "Ед." in l and "Кол-во" in l:
            u_idx = l.find("Ед.")
            q_idx = l.find("Кол-во")
            n_idx = l.find("№")
            if u_idx > 20 and q_idx > u_idx:
                col_unit_x = max(20, u_idx - 3)
                col_qty_x = max(col_unit_x + 6, q_idx - 3)
                col_note_x = col_qty_x + 14
            if n_idx > 0:
                col_num_x = max(0, n_idx - 4)
                col_name_x = n_idx + 6
            break

    def slice_col(line: str, x1: int, x2: int) -> str:
        return line[x1:x2].strip() if len(line) > x1 else ""

    rows = []
    section = "Общие"
    gnb_count = 0
    gnb_pits = ""

    # Find indices of each numbered or dashed item inside the table region
    table_lines = []
    for raw in lines:
        if any(stop in raw for stop in ["Копировал", "Формат A", "Наружный газопровод", "Ведомость объемов работ"]):
            break
        table_lines.append(raw)

    # First pass: extract GNB count reliably (handles centered multi-line AutoCAD cell)
    for idx, raw in enumerate(table_lines):
        if "Количество установок ГНБ" in raw:
            window = "\n".join(table_lines[max(0, idx - 3):min(len(table_lines), idx + 4)])
            pits = re.findall(r"\b\d+-\d+\b", window)
            if pits:
                gnb_pits = "; ".join(pits)
                gnb_count = len(pits)
            else:
                m_g = re.search(r"\bшт\s+(\d{1,2})\b", window)
                if m_g:
                    gnb_count = int(m_g.group(1))
            break

    # Second pass: scan lines and group multi-line AutoCAD table rows
    # A row anchor is either a line with a row number in col_num OR a dashed sub-item "- ..." in col_name
    sec_by_idx = {}
    cur_sec = "Общие"
    for i, raw in enumerate(table_lines):
        c_name = slice_col(raw, col_name_x, col_unit_x)
        if "Земляные работы" in raw:
            cur_sec = "Земляные работы"
        elif "Монтаж газопровода высокого давления" in raw:
            cur_sec = "Монтаж газопровода высокого давления"
            pressure = "ВД"
        elif "Монтаж газопровода низкого давления" in raw:
            cur_sec = "Монтаж газопровода низкого давления"
            pressure = "НД"
        sec_by_idx[i] = cur_sec

    # Collect structured items by scanning row anchors
    anchors = []
    for i, raw in enumerate(table_lines):
        if i < 5:
            continue
        c_num = slice_col(raw, col_num_x, col_name_x)
        c_name = slice_col(raw, col_name_x, col_unit_x)
        c_unit = slice_col(raw, col_unit_x, col_qty_x)
        c_qty = slice_col(raw, col_qty_x, col_note_x)
        if re.fullmatch(r"\d{1,2}", c_num):
            anchors.append(("num", i, c_num))
        elif re.match(r"^[-–]\s+\S", c_name):
            anchors.append(("sub", i, "—"))

    for a_idx, (kind, line_i, num_str) in enumerate(anchors):
        prev_anchor = anchors[a_idx - 1][1] if a_idx > 0 else 4
        next_anchor = anchors[a_idx + 1][1] if a_idx + 1 < len(anchors) else len(table_lines)

        # For numbered items whose title starts 1 line ABOVE the centered number (classic AutoCAD table layout!)
        lo = line_i
        if kind == "num" and line_i - 1 > prev_anchor:
            above_name = slice_col(table_lines[line_i - 1], col_name_x, col_unit_x)
            above_unit = slice_col(table_lines[line_i - 1], col_unit_x, col_qty_x)
            if above_name and not any(h in above_name for h in ["Монтаж газопровода", "Земляные работы", "Общая ведомость"]):
                if not above_unit or "Монтаж трубы" in above_name or "Монтаж крана" in above_name:
                    lo = line_i - 1

        hi = line_i + 1
        while hi < next_anchor:
            nxt = table_lines[hi]
            nxt_name = slice_col(nxt, col_name_x, col_unit_x)
            nxt_unit = slice_col(nxt, col_unit_x, col_qty_x)
            if not nxt.strip():
                break
            if any(h in nxt for h in ["Монтаж газопровода", "Земляные работы", "Согласовано", "Взам. инв"]):
                break
            # Stop if this line actually belongs as the top line of the NEXT numbered row!
            if a_idx + 1 < len(anchors) and anchors[a_idx + 1][0] == "num" and hi == anchors[a_idx + 1][1] - 1:
                if nxt_name and ("Монтаж " in nxt_name or "Установка " in nxt_name or "Разработка " in nxt_name):
                    break
            if kind == "sub" and re.match(r"^[-–]\s+\S", nxt_name):
                break
            hi += 1

        block = table_lines[lo:hi]
        name_parts = [slice_col(b, col_name_x, col_unit_x) for b in block if slice_col(b, col_name_x, col_unit_x)]
        unit_parts = [slice_col(b, col_unit_x, col_qty_x) for b in block if slice_col(b, col_unit_x, col_qty_x)]
        qty_parts = [slice_col(b, col_qty_x, col_note_x) for b in block if slice_col(b, col_qty_x, col_note_x)]

        full_name = re.sub(r"\s+", " ", " ".join(name_parts)).strip().lstrip("-– ").strip()
        unit = unit_parts[0] if unit_parts else ""
        qty_raw = next((q for q in qty_parts if re.match(r"^\d+(?:[.,]\d+)?$", q)), qty_parts[0] if qty_parts else "")
        qty = qty_raw.replace(",", ".")

        if full_name:
            rows.append({
                "section": sec_by_idx.get(line_i, "Общие"),
                "num": num_str,
                "name": full_name,
                "unit": unit,
                "qty": qty,
            })

    # Extract key certifiable material positions cleanly from parsed rows
    materials = []
    agg = {}

    def add_mat(key, title, mat_type, diameter, qty_val, unit, method=""):
        if not qty_val or not re.match(r"^\d+(?:\.\d+)?$", str(qty_val)):
            return
        if key not in agg:
            agg[key] = {
                "id": key,
                "title": title,
                "materialType": mat_type,
                "diameter": diameter,
                "qty": 0.0,
                "unit": unit,
                "pressure": pressure or "ВД/НД",
                "details": [],
            }
        agg[key]["qty"] = round(agg[key]["qty"] + float(qty_val), 2)
        if method:
            agg[key]["details"].append(f"{method}: {qty_val} {unit}")

    for row in rows:
        nm = row["name"]
        nl = nm.lower()
        if "монтаж трубы пэ" in nl and "очистка" not in nl:
            m_d = re.search(r"(63|110|160|225|32|90)[xх×]([0-9.,]+)", nm)
            d = m_d.group(1) if m_d else "63"
            wall = m_d.group(2) if m_d else ""
            method = f"ГНБ ({pressure})" if "гнб" in nl else f"откр. ({pressure})"
            add_mat(f"pipe_pe_{d}", f"Труба ПЭ100 SDR11 · Ø{d}×{wall}", "pipe_pe", d, row["qty"], row["unit"] or "м", method)
        elif "монтаж трубы стальной" in nl:
            m_d = re.search(r"(57|159|108|89|76)[xх×]([0-9.,]+)", nm)
            d = m_d.group(1) if m_d else "57"
            wall = m_d.group(2) if m_d else ""
            add_mat(f"pipe_steel_{d}", f"Труба стальная ГОСТ 10704-91 · Ø{d}×{wall}", "pipe_steel", d, row["qty"], row["unit"] or "м", pressure)
        elif "сварка стыков пэ" in nl and "зн" in nl:
            d = "160" if pressure == "НД" else "63"
            add_mat(f"coupling_pe_{d}", f"Фитинги ПЭ100 эл./св. (муфты/отводы) · Ø{d}", "coupling_pe", d, row["qty"], row["unit"] or "шт", f"стыков ЗН ({pressure})")
        elif "провода-спутника" in nl or "кабел" in nl:
            add_mat("cable_puvng", "Кабель ПуВнг(А)-LS 1×4 450/750В", "cable", "", row["qty"], row["unit"] or "м", pressure)
        elif "сигнальной ленты" in nl:
            add_mat("tape_lsg", "Сигнальная лента ЛСГ 200", "tape", "", row["qty"], row["unit"] or "м", pressure)
        elif "установка грпш" in nl:
            add_mat("grpsh_main", "ГРПШ-РДНК-400М-1/1… (зав. №051351)", "grpsh", "", row["qty"], row["unit"] or "шт", "ООО «Эльтон»")

    for m in agg.values():
        m["desc"] = f"{m['pressure']} · {m['qty']} {m['unit']}" + (f" ({', '.join(m['details'])})" if m["details"] else "")
        materials.append(m)

    return {
        "ok": True,
        "meta": {
            "code": code,
            "pressure": pressure,
            "customer": customer,
            "applicant": applicant,
            "gnbCount": gnb_count,
            "gnbPits": gnb_pits,
            "fileName": Path(pdf_path).name,
        },
        "rowCount": len(rows),
        "rows": rows,
        "materials": materials,
    }


def date_in_range(target_iso: str, from_iso: str, to_iso: str) -> str:
    if not target_iso or not to_iso:
        return "unknown"
    if from_iso and target_iso < from_iso:
        return "future"
    if target_iso > to_iso:
        return "expired"
    return "valid"


def cmd_match(archive_json_path: str, payload_json_path: str):
    archive = json.loads(Path(archive_json_path).read_text("utf-8"))
    items = archive.get("items", []) if isinstance(archive, dict) else archive
    payload = json.loads(Path(payload_json_path).read_text("utf-8"))

    materials = payload.get("materials", [])
    purchase_date = payload.get("purchaseDate", "2026-04-22")
    permission_date = payload.get("permissionDate", "2026-03-10")

    results = []
    for mat in materials:
        mtype = mat.get("materialType", "other")
        diam = str(mat.get("diameter", "")).strip()

        # Find matching certificates
        cert_types = {mtype}
        if mtype in ("elbow_pe", "coupling_pe", "tee_pe", "saddle_pe", "cap_pe", "head_pe", "reducer_pe"):
            cert_types.add("fittings_pe")

        matched_certs = []
        for it in items:
            if it.get("kind") != "cert":
                continue
            if it.get("materialType") not in cert_types:
                continue
            validity = date_in_range(purchase_date, it.get("from", ""), it.get("to", ""))
            score = 100
            if validity == "valid":
                score += 50
            elif validity == "expired":
                score -= 30
            if diam and diam in (it.get("diameters") or []):
                score += 20
            if "397" in it.get("number", "") or "466" in it.get("number", ""):
                score += 10
            note = (
                f"Действует на дату поставки ({fmt_ru_date_short(purchase_date)})."
                if validity == "valid"
                else f"Внимание: срок истёк ({fmt_ru_date_short(it.get('to',''))}) до даты поставки ({fmt_ru_date_short(purchase_date)})!"
                if validity == "expired"
                else f"Начало действия ({fmt_ru_date_short(it.get('from',''))}) позже даты поставки!"
                if validity == "future"
                else "Требуется проверка срока действия инженером."
            )
            matched_certs.append({
                "id": it.get("id"),
                "number": it.get("number"),
                "name": it.get("name"),
                "manufacturer": it.get("manufacturer", ""),
                "from": it.get("from", ""),
                "to": it.get("to", ""),
                "file": it.get("path", ""),
                "url": it.get("url", ""),
                "validity": validity,
                "score": score,
                "note": note,
            })
        matched_certs.sort(key=lambda x: (-x["score"], x["number"]))

        # Find matching batch passports
        matched_passports = []
        for it in items:
            if it.get("kind") != "passport":
                continue
            if it.get("materialType") != mtype:
                continue
            it_diams = it.get("diameters") or []
            if diam and it_diams and not any(d == diam or d.startswith(diam + "x") for d in it_diams):
                continue
            bdate = it.get("batchDate", "")
            # Prefer closest passport dated <= purchase_date
            delta_days = 9999
            is_before = False
            if bdate and purchase_date:
                try:
                    d_b = datetime.date.fromisoformat(bdate)
                    d_p = datetime.date.fromisoformat(purchase_date)
                    diff = (d_p - d_b).days
                    is_before = diff >= 0
                    delta_days = abs(diff)
                except Exception:
                    pass
            p_score = (200 if is_before else 50) - min(delta_days, 180)
            matched_passports.append({
                "id": it.get("id"),
                "number": it.get("number"),
                "name": it.get("name"),
                "manufacturer": it.get("manufacturer", ""),
                "date": bdate,
                "file": it.get("path", ""),
                "url": it.get("url", ""),
                "isBeforePurchase": is_before,
                "score": p_score,
            })
        matched_passports.sort(key=lambda x: (-x["score"], x["date"]))

        if not matched_certs and not matched_passports:
            status = "missing"
        elif matched_certs and any(c["validity"] == "expired" for c in matched_certs[:2]):
            status = "review"
        elif matched_certs and matched_certs[0]["validity"] == "valid":
            status = "suggested"
        else:
            status = "review"

        results.append({
            **mat,
            "status": status,
            "candidates": matched_certs[:6],
            "passports": matched_passports[:6],
            "recommendedCertIdx": 0 if matched_certs else -1,
            "recommendedPassportIdx": 0 if matched_passports else -1,
        })

    return {
        "ok": True,
        "archiveTotal": len(items),
        "purchaseDate": purchase_date,
        "permissionDate": permission_date,
        "results": results,
    }


def compute_hidden_sheets(all_sheet_names: list, tab_config: dict) -> set:
    """
    Determines which of the 125 real PRANA workbook sheets should be marked
    state="hidden" (never deleted -> zero #REF! formula corruption).
    """
    if not isinstance(tab_config, dict) or not tab_config:
        return set()

    vd_pod = tab_config.get("vdPod", True)
    vd_nad = tab_config.get("vdNad", True)
    grpsh = tab_config.get("grpsh", True)
    nd_pod = tab_config.get("ndPod", True)
    nd_nad = tab_config.get("ndNad", True)
    journals = tab_config.get("journals", True)
    try:
        gnb_count = max(0, min(11, int(tab_config.get("gnbCount", 11))))
    except Exception:
        gnb_count = 11

    hidden = set()
    gnb_re = re.compile(r"^(\d{1,2})(гнб|прот|проф|ИП|АП|карта|АПБК)$")
    for name in all_sheet_names:
        if name in ("ИСХОДНИК", "АЗСО"):
            continue
        m = gnb_re.match(name)
        if m:
            num = int(m.group(1))
            if num > gnb_count:
                hidden.add(name)
            elif num <= 6 and not vd_pod:
                hidden.add(name)
            elif num >= 7 and not nd_pod:
                hidden.add(name)
            continue
        if not vd_pod and name in ("СПподВД", "12подс", "13мпэтр", "14мцв", "15каб", "16зпес", "17очПЭВД", "испподВД", "18кран", "19зпес", "20лент", "21змех", "22ков"):
            hidden.add(name)
        if not vd_nad and name in ("СПнадВД", "23очСТВД", "испнадзВД"):
            hidden.add(name)
        if not grpsh and name in ("СПГРПШ", "42подставка", "43ГРПШ", "44молнзазем", "45площ", "46огражд"):
            hidden.add(name)
        if not nd_pod and name in ("СПподНД", "33подс", "34мпэтр", "35мцв", "36каб", "37зпес", "38лент", "39змех", "40очПЭНД", "испподНД"):
            hidden.add(name)
        if not nd_nad and name in ("СПнадНД", "41очСТНД", "испнадзНД"):
            hidden.add(name)
        if not journals and (name.startswith("ЖСв") or name.startswith("ОЖР")):
            hidden.add(name)
    return hidden


def cmd_generate_excel(template_xlsx: str, payload_json_path: str, out_xlsx: str):
    """
    Surgically updates specific string cells in sheet ИСХОДНИК (xl/worksheets/sheet121.xml),
    optionally hides unused tabs via workbook.xml state="hidden" (zero #REF! errors!),
    and leaves all 124 other sheets, formulas, drawings, styles, and print layouts untouched.
    """
    payload = json.loads(Path(payload_json_path).read_text("utf-8"))
    obj_name = str(payload.get("objectName") or "").strip()
    short_addr = str(payload.get("shortAddress") or "").strip()
    project_code = str(payload.get("projectCode") or "").strip()
    approval_text = str(payload.get("approvalText") or "").strip()
    grpsh_model = str(payload.get("grpshModel") or "").strip()
    grpsh_serial = str(payload.get("grpshSerial") or "").strip()
    grpsh_passport = str(payload.get("grpshPassport") or "").strip()
    certs_vd = str(payload.get("certsVd") or "").strip()
    certs_nd = str(payload.get("certsNd") or "").strip()
    certs_steel = str(payload.get("certsSteel") or "").strip()
    tab_config = payload.get("tabConfig") or {}

    updates = {}
    if obj_name:
        updates["D2"] = obj_name
    if short_addr:
        updates["D5"] = short_addr
    if project_code:
        updates["D13"] = project_code
    if approval_text:
        updates["K13"] = approval_text
    if certs_vd:
        updates["D320"] = certs_vd
    if certs_steel:
        updates["D324"] = certs_steel
    if grpsh_model:
        updates["D327"] = grpsh_model
    if grpsh_model and grpsh_serial:
        updates["D328"] = f"{grpsh_model} (заводской номер {grpsh_serial})"
    if grpsh_passport:
        updates["D332"] = grpsh_passport
    if certs_nd:
        updates["D370"] = certs_nd

    NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
    R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
    ET.register_namespace("", NS)

    with zipfile.ZipFile(template_xlsx, "r") as zin:
        wb_bytes = zin.read("xl/workbook.xml")
        for m_ns in re.finditer(rb'xmlns:([a-zA-Z0-9_]+)="([^"]+)"', wb_bytes[:2000]):
            ET.register_namespace(m_ns.group(1).decode(), m_ns.group(2).decode())
        wb = ET.fromstring(wb_bytes)
        rels = ET.fromstring(zin.read("xl/_rels/workbook.xml.rels"))
        rel_map = {el.attrib["Id"]: el.attrib["Target"] for el in rels}

        all_sheet_els = wb.findall(f".//{{{NS}}}sheet")
        all_names = [sh.attrib.get("name", "") for sh in all_sheet_els]
        hidden_set = compute_hidden_sheets(all_names, tab_config)

        target_sheet = None
        for sh in all_sheet_els:
            sname = sh.attrib.get("name", "")
            if sname == "ИСХОДНИК":
                rid = sh.attrib[f"{{{R_NS}}}id"]
                target_sheet = "xl/" + rel_map[rid].lstrip("/")
            if tab_config:
                if sname in hidden_set:
                    sh.set("state", "hidden")
                elif "state" in sh.attrib:
                    del sh.attrib["state"]

        if not target_sheet:
            raise RuntimeError("Sheet ИСХОДНИК not found in template")

        new_wb_xml = ET.tostring(wb, encoding="utf-8", xml_declaration=True) if tab_config else wb_bytes

        ss_root = ET.fromstring(zin.read("xl/sharedStrings.xml"))
        existing_si = ss_root.findall(f"{{{NS}}}si")
        next_idx = len(existing_si)

        cell_to_sst = {}
        for ref, text_val in updates.items():
            si = ET.SubElement(ss_root, f"{{{NS}}}si")
            t_el = ET.SubElement(si, f"{{{NS}}}t")
            if text_val.startswith(" ") or text_val.endswith(" "):
                t_el.set("{http://www.w3.org/XML/1998/namespace}space", "preserve")
            t_el.text = text_val
            cell_to_sst[ref] = str(next_idx)
            next_idx += 1

        ss_root.set("count", str(next_idx))
        ss_root.set("uniqueCount", str(next_idx))
        new_ss_xml = ET.tostring(ss_root, encoding="utf-8", xml_declaration=True)

        sheet_bytes = zin.read(target_sheet)
        for m_ns in re.finditer(rb'xmlns:([a-zA-Z0-9_]+)="([^"]+)"', sheet_bytes[:1500]):
            ET.register_namespace(m_ns.group(1).decode(), m_ns.group(2).decode())

        sh_root = ET.fromstring(sheet_bytes)
        updated_cells = []
        for c in sh_root.findall(f".//{{{NS}}}c"):
            ref = c.attrib.get("r")
            if ref in cell_to_sst:
                c.set("t", "s")
                v_el = c.find(f"{{{NS}}}v")
                if v_el is None:
                    v_el = ET.SubElement(c, f"{{{NS}}}v")
                v_el.text = cell_to_sst[ref]
                updated_cells.append(ref)

        new_sheet_xml = ET.tostring(sh_root, encoding="utf-8", xml_declaration=True)

        with zipfile.ZipFile(out_xlsx, "w", compression=zipfile.ZIP_DEFLATED) as zout:
            for item in zin.infolist():
                if item.filename == "xl/workbook.xml":
                    zout.writestr(item, new_wb_xml)
                elif item.filename == "xl/sharedStrings.xml":
                    zout.writestr(item, new_ss_xml)
                elif item.filename == target_sheet:
                    zout.writestr(item, new_sheet_xml)
                else:
                    zout.writestr(item, zin.read(item.filename))

    return {
        "ok": True,
        "updatedCells": updated_cells,
        "sheet": target_sheet,
        "totalSheets": len(all_names),
        "hiddenSheets": len(hidden_set),
        "visibleSheets": len(all_names) - len(hidden_set),
        "size": Path(out_xlsx).stat().st_size,
    }


def patch_docx_paragraphs(src_docx: Path, dst_docx: Path, replacements: dict):
    """
    Replaces text inside specific matching paragraphs of word/document.xml
    while preserving paragraph/run formatting.
    """
    W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
    with zipfile.ZipFile(src_docx, "r") as zin:
        xml_bytes = zin.read("word/document.xml")
        for m_ns in re.finditer(rb'xmlns:([a-zA-Z0-9_]+)="([^"]+)"', xml_bytes[:4000]):
            ET.register_namespace(m_ns.group(1).decode(), m_ns.group(2).decode())
        root = ET.fromstring(xml_bytes)

        for p in root.iter(f"{{{W_NS}}}p"):
            t_nodes = list(p.iter(f"{{{W_NS}}}t"))
            if not t_nodes:
                continue
            full_text = "".join(t.text or "" for t in t_nodes)
            new_text = full_text
            for kind, fn in replacements.items():
                new_text = fn(new_text)
            if new_text != full_text:
                t_nodes[0].text = new_text
                t_nodes[0].set("{http://www.w3.org/XML/1998/namespace}space", "preserve")
                for extra in t_nodes[1:]:
                    extra.text = ""

        new_xml = ET.tostring(root, encoding="utf-8", xml_declaration=True)
        with zipfile.ZipFile(dst_docx, "w", compression=zipfile.ZIP_DEFLATED) as zout:
            for item in zin.infolist():
                if item.filename == "word/document.xml":
                    zout.writestr(item, new_xml)
                else:
                    zout.writestr(item, zin.read(item.filename))


def cmd_generate_word(templates_dir: str, payload_json_path: str, out_path: str, act_num: str = "all"):
    payload = json.loads(Path(payload_json_path).read_text("utf-8"))
    act_date_long = fmt_ru_date_long(payload.get("actDate") or payload.get("sourceDate") or "2026-07-03")
    obj_name = str(payload.get("objectName") or "").strip()
    certs_summary = str(payload.get("certsSummary") or "").strip()
    grpsh_summary = str(payload.get("grpshPassport") or "").strip()
    grpsh_serial = str(payload.get("grpshSerial") or "").strip()

    def build_repls(num: int):
        repls = {
            "date": lambda s: re.sub(r"\d{1,2}\s+[а-яё]+\s+20\d{2}\s*г\.?", act_date_long, s, flags=re.IGNORECASE)
            if ("Настоящий акт составлен" in s or s.strip().startswith("от ") or "договор №" in s) else s,
        }
        if obj_name:
            repls["obj"] = lambda s: obj_name if ("Подключение (технологическое присоединение)" in s and "Заявитель:" in s) else s
        if num in (1, 2) and certs_summary:
            repls["certs"] = lambda s: certs_summary if ("сертификат соответствия" in s.lower() and len(s) > 80) else s
        if num == 3 and grpsh_summary:
            repls["grpsh_cert"] = lambda s: grpsh_summary if ("паспорт б/н" in s.lower() and "грпш" in s.lower()) else s
        if num == 3 and grpsh_serial:
            repls["grpsh_sn"] = lambda s: re.sub(r"заводской номер\s+\d+", f"заводской номер {grpsh_serial}", s)
        return repls

    tdir = Path(templates_dir)
    act_files = {
        "1": ("Акт верификации №1.docx", "Акт_верификации_1_18-9-1.docx"),
        "2": ("Акт верификации №2.docx", "Акт_верификации_2_18-9-1.docx"),
        "3": ("Акт верификации №3 ГРПШ.docx", "Акт_верификации_3_ГРПШ_18-9-1.docx"),
    }

    if act_num in act_files:
        src_name, _ = act_files[act_num]
        patch_docx_paragraphs(tdir / src_name, Path(out_path), build_repls(int(act_num)))
        return {"ok": True, "mode": f"act-{act_num}", "size": Path(out_path).stat().st_size}

    # Build ZIP bundle with all 3 updated Word acts + manifest
    tmp_dir = Path(out_path).parent
    generated = []
    with zipfile.ZipFile(out_path, "w", compression=zipfile.ZIP_DEFLATED) as zbundle:
        for num_str, (src_name, dst_name) in act_files.items():
            tmp_doc = tmp_dir / f".tmp_act_{num_str}_{os.getpid()}.docx"
            try:
                patch_docx_paragraphs(tdir / src_name, tmp_doc, build_repls(int(num_str)))
                zbundle.write(tmp_doc, arcname=dst_name)
                generated.append(dst_name)
            finally:
                if tmp_doc.exists():
                    tmp_doc.unlink()
        manifest = [
            f"Пакет актов верификации (ООО «ПРАНА»)",
            f"Объект: {obj_name}",
            f"Шифр: {payload.get('projectCode', '18/9/1_25050350-ГСН')}",
            f"Дата актов: {act_date_long}",
            "",
            "Файлы в архиве:",
            *[f"  - {g}" for g in generated],
        ]
        zbundle.writestr("Опись_актов.txt", "\n".join(manifest).encode("utf-8"))

    return {"ok": True, "mode": "zip", "files": generated, "size": Path(out_path).stat().st_size}


def map_row_to_gesn(row: dict) -> dict:
    name = str(row.get("name") or "")
    nl = name.lower()
    sec = str(row.get("section") or "")
    unit = str(row.get("unit") or "").replace("м3", "м³").replace("м2", "м²")
    qty = str(row.get("qty") or "")

    code, group, note, needs_review = "ГЭСН 24-02 (уточнить)", "Наружный газопровод", "Требует выбора расценки сметчиком", True
    if "экскаватор" in nl:
        code, group, note, needs_review = "ГЭСН 01-01-013", "Земляные работы (мех.)", "Разработка грунта экскаватором", False
    elif "вручную" in nl or "доработка грунта" in nl:
        code, group, note, needs_review = "ГЭСН 01-02-055", "Земляные работы (руч.)", "Доработка / разработка грунта вручную", False
    elif "песчаных слоев" in nl or "засыпка траншеи песком" in nl:
        code, group, note, needs_review = "ГЭСН 01-02-027", "Устройство песчаного основания/засыпки", "Песок для строительных работ", False
    elif "обратная засыпка" in nl:
        code, group, note, needs_review = "ГЭСН 01-01-033", "Обратная засыпка", "Засыпка траншей и котлованов грунтом", False
    elif "планировка" in nl:
        code, group, note, needs_review = "ГЭСН 01-02-025", "Планировка площадей", "Восстановление и планировка", False
    elif "методом гнб" in nl or "установок гнб" in nl:
        code, group, note, needs_review = "ГЭСН 04-01-065", "Бестраншейная прокладка (ГНБ / ННБ)", "Проверить диаметр и категорию грунта", True
    elif "трубы пэ" in nl and "монтаж" in nl:
        code, group, note, needs_review = "ГЭСН 24-02-001", "Монтаж ПЭ газопровода", "Открытый способ прокладки ПЭ100 SDR11", False
    elif "трубы стальной" in nl and "монтаж" in nl:
        code, group, note, needs_review = "ГЭСН 24-02-012", "Монтаж стального газопровода", "Надземная/выходная часть, проверить АКЗ", False
    elif "цокольного ввода" in nl:
        code, group, note, needs_review = "ГЭСН 24-02-030", "Выход из земли (цокольный ввод)", "Учитывать комплект цокольного ввода", False
    elif "крана" in nl or "ифс" in nl or "нспс" in nl or "отвод" in nl or "переход" in nl or "заглушка" in nl:
        code, group, note, needs_review = "ГЭСН 24-02-041", "Арматура и фасонные части", "Сверить прайс/материал по спецификации", True
    elif "сварка стыков" in nl or "сварка пэ" in nl:
        code, group, note, needs_review = "ГЭСН 24-02-052", "Сварочные работы (ЗН / встык / сталь)", "Проверить учёт деталей с ЗН", False
    elif "очистка" in nl or "испытание" in nl:
        code, group, note, needs_review = "ГЭСН 24-02-101", "Очистка и пневмоиспытания / ВИК / РК", "Приёмочные испытания газопровода", False
    elif "сигнальной ленты" in nl or "провода-спутника" in nl:
        code, group, note, needs_review = "ГЭСН 24-02-061", "Лента ЛСГ и провод-спутник", "Укладка в траншее / протяжка с ГНБ", False
    elif "грпш" in nl or "молниезащиты" in nl or "молниеотвода" in nl or "свечи" in nl:
        code, group, note, needs_review = "ГЭСН 24-02-075", "Узел ГРПШ и обвязка", "Проверить стоимость оборудования ГРПШ отдельно", True
    elif "столбиков" in nl or "табличек" in nl:
        code, group, note, needs_review = "ГЭСН 24-02-065", "Опознавательные знаки", "Столбики СОГ и таблички", False

    return {
        "section": sec,
        "num": row.get("num", ""),
        "name": name,
        "unit": unit,
        "qty": qty,
        "gesnCode": code,
        "gesnGroup": group,
        "note": note,
        "needsReview": needs_review,
    }


def write_simple_xlsx(out_path: str, sheet_title: str, headers: list, data_rows: list):
    """Creates a clean, standards-compliant standalone .xlsx file using pure Python stdlib."""
    def xml_esc(s):
        return (
            str(s or "")
            .replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace('"', "&quot;")
        )

    def col_letter(idx: int) -> str:
        res = ""
        n = idx + 1
        while n > 0:
            n, rem = divmod(n - 1, 26)
            res = chr(65 + rem) + res
        return res

    rows_xml = []
    all_rows = [headers] + data_rows
    for r_idx, row in enumerate(all_rows, start=1):
        cells = []
        style = ' s="1"' if r_idx == 1 else ''
        for c_idx, val in enumerate(row):
            ref = f"{col_letter(c_idx)}{r_idx}"
            if r_idx > 1 and isinstance(val, (int, float)):
                cells.append(f'<c r="{ref}"><v>{val}</v></c>')
            else:
                cells.append(f'<c r="{ref}" t="inlineStr"{style}><is><t>{xml_esc(val)}</t></is></c>')
        rows_xml.append(f'<row r="{r_idx}">{"".join(cells)}</row>')

    sheet_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        '<cols>'
        '<col min="1" max="1" width="7" customWidth="1"/>'
        '<col min="2" max="2" width="26" customWidth="1"/>'
        '<col min="3" max="3" width="54" customWidth="1"/>'
        '<col min="4" max="4" width="10" customWidth="1"/>'
        '<col min="5" max="5" width="12" customWidth="1"/>'
        '<col min="6" max="6" width="20" customWidth="1"/>'
        '<col min="7" max="7" width="32" customWidth="1"/>'
        '<col min="8" max="8" width="38" customWidth="1"/>'
        '</cols>'
        f'<sheetData>{"".join(rows_xml)}</sheetData>'
        '</worksheet>'
    )
    styles_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
        '<fonts count="2"><font><sz val="10"/><name val="Calibri"/></font>'
        '<font><b/><sz val="10"/><name val="Calibri"/></font></fonts>'
        '<fills count="2"><fill><patternFill patternType="none"/></fill>'
        '<fill><patternFill patternType="solid"><fgColor rgb="FFEAF0FF"/></patternFill></fill></fills>'
        '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'
        '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
        '<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
        '<xf numFmtId="0" fontId="1" fillId="1" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs>'
        '</styleSheet>'
    )
    wb_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
        f'<sheets><sheet name="{xml_esc(sheet_title[:31])}" sheetId="1" r:id="rId1"/></sheets>'
        '</workbook>'
    )
    wb_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
        '</Relationships>'
    )
    root_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
        '</Relationships>'
    )
    content_types = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        '<Default Extension="xml" ContentType="application/xml"/>'
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
        '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
        '</Types>'
    )
    with zipfile.ZipFile(out_path, "w", compression=zipfile.ZIP_DEFLATED) as z:
        z.writestr("[Content_Types].xml", content_types)
        z.writestr("_rels/.rels", root_rels)
        z.writestr("xl/workbook.xml", wb_xml)
        z.writestr("xl/_rels/workbook.xml.rels", wb_rels)
        z.writestr("xl/styles.xml", styles_xml)
        z.writestr("xl/worksheets/sheet1.xml", sheet_xml)


def cmd_export_smeta(payload_json_path: str, out_xlsx: str = ""):
    payload = json.loads(Path(payload_json_path).read_text("utf-8"))
    raw_rows = payload.get("rows", [])
    mapped = [map_row_to_gesn(r) for r in raw_rows]
    if out_xlsx:
        headers = ["№", "Раздел ВОР", "Наименование работы / материала", "Ед. изм.", "Кол-во", "Группа ГЭСН", "Категория сметы", "Комментарий сметчику"]
        data_rows = []
        for idx, m in enumerate(mapped, start=1):
            q = m["qty"]
            try:
                q_num = float(q)
            except Exception:
                q_num = q
            data_rows.append([idx, m["section"], m["name"], m["unit"], q_num, m["gesnCode"], m["gesnGroup"], m["note"]])
        write_simple_xlsx(out_xlsx, "ГРАНД-Смета ВОР", headers, data_rows)
        return {"ok": True, "count": len(mapped), "reviewCount": sum(1 for m in mapped if m["needsReview"]), "size": Path(out_xlsx).stat().st_size}
    return {"ok": True, "count": len(mapped), "reviewCount": sum(1 for m in mapped if m["needsReview"]), "items": mapped}


def cmd_export_dxf(payload_json_path: str, out_dxf: str):
    """
    Generates a real, standards-compliant AutoCAD DXF (AC1009 / R12) containing:
      1. Pipeline plan view (layers TRASSA_PLAN, GNB_PLAN, PIKETAZH_TEXT)
      2. Longitudinal profile with ground line, pipe/GNB sag curve, elevation grid, and chainage table
         (layers PROFIL_GROUND, PROFIL_PIPE, PROFIL_GRID, PIKETAZH_TEXT)
    Pure Python stdlib — opens in AutoCAD, Civil 3D, NanoCAD, LibreCAD, QCAD.
    """
    payload = json.loads(Path(payload_json_path).read_text("utf-8"))
    points = payload.get("points", [])
    segments = payload.get("segments", [])
    code = str(payload.get("projectCode") or "18/9/1_25050350-ГСН")
    diameter = str(payload.get("diameter") or "63")
    wall = str(payload.get("wall") or "5.8")

    if len(points) < 2:
        raise ValueError("Need at least 2 route points to export DXF")

    # Compute cumulative chainage (pk in meters)
    pks = [0.0]
    for i in range(1, len(points)):
        dx = float(points[i]["x"]) - float(points[i - 1]["x"])
        dy = float(points[i]["y"]) - float(points[i - 1]["y"])
        pks.append(pks[-1] + (dx * dx + dy * dy) ** 0.5)

    ents = []

    def add_line(layer, x1, y1, x2, y2, color=None):
        ents.extend(["0", "LINE", "8", layer])
        if color is not None:
            ents.extend(["62", str(color)])
        ents.extend([
            "10", f"{x1:.3f}", "20", f"{y1:.3f}", "30", "0.0",
            "11", f"{x2:.3f}", "21", f"{y2:.3f}", "31", "0.0",
        ])

    def add_circle(layer, cx, cy, r, color=None):
        ents.extend(["0", "CIRCLE", "8", layer])
        if color is not None:
            ents.extend(["62", str(color)])
        ents.extend(["10", f"{cx:.3f}", "20", f"{cy:.3f}", "30", "0.0", "40", f"{r:.3f}"])

    def add_text(layer, x, y, text_val, height=2.2, rot=0.0, color=None):
        safe = str(text_val).replace("\r", " ").replace("\n", " ")
        ents.extend(["0", "TEXT", "8", layer])
        if color is not None:
            ents.extend(["62", str(color)])
        ents.extend([
            "10", f"{x:.3f}", "20", f"{y:.3f}", "30", "0.0",
            "40", f"{height:.2f}", "1", safe, "50", f"{rot:.1f}",
        ])

    def fmt_pk(m: float) -> str:
        hm = int(m // 100)
        rem = m - hm * 100
        return f"PK{hm}+{rem:04.1f}"

    # 1. PLAN VIEW (offset Y = +120 m above profile)
    plan_y0 = 120.0
    add_text("PIKETAZH_TEXT", 0.0, plan_y0 + 95.0, f"PLAN TRASSY: {code} | PE100 SDR11 D{diameter}x{wall} | L={pks[-1]:.1f} m", height=3.2, color=5)
    for i in range(len(points) - 1):
        p1, p2 = points[i], points[i + 1]
        seg = segments[i] if i < len(segments) else {}
        is_gnb = seg.get("method") == "gnb"
        layer = "GNB_PLAN" if is_gnb else "TRASSA_PLAN"
        color = 6 if is_gnb else 5
        x1, y1 = float(p1["x"]), plan_y0 + float(p1["y"])
        x2, y2 = float(p2["x"]), plan_y0 + float(p2["y"])
        add_line(layer, x1, y1, x2, y2, color=color)
        seg_len = pks[i + 1] - pks[i]
        mx, my = (x1 + x2) / 2.0, (y1 + y2) / 2.0
        add_text("PIKETAZH_TEXT", mx, my + 2.0, f"{'GNB' if is_gnb else 'TR'} {seg_len:.1f}m", height=2.0, color=color)

    for i, pt in enumerate(points):
        px, py = float(pt["x"]), plan_y0 + float(pt["y"])
        add_circle("TRASSA_PLAN", px, py, 1.2, color=5)
        add_text("PIKETAZH_TEXT", px + 1.8, py + 1.8, f"T{i+1} ({fmt_pk(pks[i])})", height=2.0, color=7)

    # 2. LONGITUDINAL PROFILE (X = chainage in m, Y = elevation * 5 vertical exaggeration)
    v_scale = 5.0
    min_z = min(float(pt.get("pipeZ", float(pt.get("groundZ", 20.0)) - 1.5)) for pt in points) - 2.0
    base_y = 0.0
    total_l = max(10.0, pks[-1])

    def prof_y(z_val: float) -> float:
        return base_y + (z_val - min_z) * v_scale

    add_text("PIKETAZH_TEXT", 0.0, prof_y(min_z + 6.0) + 12.0, f"PRODOLNYJ PROFIL (M 1:1000 / 1:200): {code} | PE100 D{diameter}x{wall}", height=3.2, color=3)

    # Ground line + Pipe/GNB curve
    for i in range(len(points) - 1):
        gz1, gz2 = float(points[i].get("groundZ", 20.0)), float(points[i + 1].get("groundZ", 20.0))
        pz1 = float(points[i].get("pipeZ", gz1 - 1.5))
        pz2 = float(points[i + 1].get("pipeZ", gz2 - 1.5))
        x1, x2 = pks[i], pks[i + 1]
        add_line("PROFIL_GROUND", x1, prof_y(gz1), x2, prof_y(gz2), color=3)

        seg = segments[i] if i < len(segments) else {}
        if seg.get("method") == "gnb":
            # Smooth 8-step parabolic sag arc for GNB bore
            sag = float(seg.get("gnbExtraDepth", 1.2))
            steps = 8
            prev_x, prev_y = x1, prof_y(pz1)
            for st in range(1, steps + 1):
                t = st / steps
                sx = x1 + (x2 - x1) * t
                sz = pz1 + (pz2 - pz1) * t - 4.0 * sag * t * (1.0 - t)
                sy = prof_y(sz)
                add_line("PROFIL_PIPE", prev_x, prev_y, sx, sy, color=6)
                prev_x, prev_y = sx, sy
        else:
            add_line("PROFIL_PIPE", x1, prof_y(pz1), x2, prof_y(pz2), color=5)

    # Profile footer table (Grid: Ground Z, Pipe Z, Depth, Chainage)
    row_h = 8.0
    table_rows = [
        ("Zemlya, m", lambda i: f"{float(points[i].get('groundZ', 20.0)):.2f}"),
        ("Truba, m", lambda i: f"{float(points[i].get('pipeZ', float(points[i].get('groundZ', 20.0)) - 1.5)):.2f}"),
        ("Glubina, m", lambda i: f"{float(points[i].get('groundZ', 20.0)) - float(points[i].get('pipeZ', float(points[i].get('groundZ', 20.0)) - 1.5)):.2f}"),
        ("Piketazh", lambda i: fmt_pk(pks[i])),
    ]
    left_label_x = -26.0
    for r_i, (r_lbl, _) in enumerate(table_rows):
        y_top = base_y - r_i * row_h
        y_bot = y_top - row_h
        add_line("PROFIL_GRID", left_label_x, y_top, total_l, y_top, color=8)
        add_text("PIKETAZH_TEXT", left_label_x + 1.0, y_bot + 2.5, r_lbl, height=1.9, color=7)
    add_line("PROFIL_GRID", left_label_x, base_y - len(table_rows) * row_h, total_l, base_y - len(table_rows) * row_h, color=8)
    add_line("PROFIL_GRID", left_label_x, base_y, left_label_x, base_y - len(table_rows) * row_h, color=8)

    for i, pt in enumerate(points):
        x = pks[i]
        gz = float(pt.get("groundZ", 20.0))
        add_line("PROFIL_GRID", x, prof_y(gz), x, base_y - len(table_rows) * row_h, color=8)
        for r_i, (_, fn) in enumerate(table_rows):
            y_bot = base_y - (r_i + 1) * row_h
            add_text("PIKETAZH_TEXT", x + 1.0, y_bot + 2.5, fn(i), height=1.7, color=7)

    # Assemble minimal clean AC1009 (R12) DXF
    layers = [
        ("TRASSA_PLAN", 5),
        ("GNB_PLAN", 6),
        ("PROFIL_GROUND", 3),
        ("PROFIL_PIPE", 5),
        ("PROFIL_GRID", 8),
        ("PIKETAZH_TEXT", 7),
    ]
    dxf_lines = [
        "0", "SECTION", "2", "HEADER",
        "9", "$ACADVER", "1", "AC1009",
        "9", "$INSUNITS", "70", "6",
        "0", "ENDSEC",
        "0", "SECTION", "2", "TABLES",
        "0", "TABLE", "2", "LAYER", "70", str(len(layers)),
    ]
    for lname, lcol in layers:
        dxf_lines.extend(["0", "LAYER", "2", lname, "70", "0", "62", str(lcol), "6", "CONTINUOUS"])
    dxf_lines.extend([
        "0", "ENDTAB",
        "0", "ENDSEC",
        "0", "SECTION", "2", "ENTITIES",
        *ents,
        "0", "ENDSEC",
        "0", "EOF",
    ])
    Path(out_dxf).write_text("\n".join(dxf_lines) + "\n", encoding="utf-8")
    return {"ok": True, "points": len(points), "totalLength": round(pks[-1], 2), "size": Path(out_dxf).stat().st_size}


def cmd_export_accounting(payload_json_path: str, out_xlsx: str):
    payload = json.loads(Path(payload_json_path).read_text("utf-8"))
    acc = payload.get("accounting") or payload
    headers = ["Раздел", "Контрагент / Назначение", "Документ", "Дата", "Сумма, ₽", "Статус", "Комментарий для 1С"]
    rows = []
    rows.append([
        "Заказчик",
        str(acc.get("customer") or "ПАО «Газпром газораспределение СО»"),
        f"Договор {acc.get('contractNum', '25050350')} / КС-2, КС-3",
        str(acc.get("ksDate") or ""),
        float(acc.get("contractSum") or 0),
        str(acc.get("ksStatus") or "В работе"),
        f"ЭДО: {acc.get('edoStatus', 'Черновик')} · Оплачено: {acc.get('paidFromCustomer', 0)} ₽",
    ])
    for item in acc.get("updItems") or []:
        rows.append([
            "Поставка (УПД)",
            str(item.get("supplier") or ""),
            f"{item.get('docNum', '')} · {item.get('material', '')}",
            str(item.get("date") or ""),
            float(item.get("amount") or 0),
            "Оплачен" if item.get("paid") else "К оплате",
            "Привязано к подбору паспортов партий ПТО",
        ])
    for sub_c in acc.get("subcontractors") or []:
        rows.append([
            "Субподряд",
            str(sub_c.get("name") or ""),
            f"{sub_c.get('work', '')} ({sub_c.get('actNum', '')})",
            str(sub_c.get("actDate") or ""),
            float(sub_c.get("amount") or 0),
            "Оплачен" if sub_c.get("paid") else ("Акт подписан" if sub_c.get("actSigned") else "В работе"),
            "Взаиморасчёты с субподрядчиком (сч. 60)",
        ])
    write_simple_xlsx(out_xlsx, "Бухгалтерия 1С", headers, rows)
    return {"ok": True, "rows": len(rows), "size": Path(out_xlsx).stat().st_size}


def main():
    if len(sys.argv) < 2:
        print(json.dumps({"ok": False, "error": "Missing command"}))
        sys.exit(1)
    cmd = sys.argv[1]
    try:
        if cmd == "parse-vor":
            out = cmd_parse_vor(sys.argv[2])
        elif cmd == "match":
            out = cmd_match(sys.argv[2], sys.argv[3])
        elif cmd == "generate-excel":
            out = cmd_generate_excel(sys.argv[2], sys.argv[3], sys.argv[4])
        elif cmd == "generate-word":
            out = cmd_generate_word(sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5] if len(sys.argv) > 5 else "all")
        elif cmd == "export-smeta":
            out = cmd_export_smeta(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else "")
        elif cmd == "export-dxf":
            out = cmd_export_dxf(sys.argv[2], sys.argv[3])
        elif cmd == "export-accounting":
            out = cmd_export_accounting(sys.argv[2], sys.argv[3])
        elif cmd == "parse-filename":
            out = {"ok": True, "item": classify_archive_entry(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else "")}
        else:
            raise ValueError(f"Unknown command: {cmd}")
        print(json.dumps(out, ensure_ascii=False))
    except Exception as exc:
        print(json.dumps({"ok": False, "error": str(exc)}, ensure_ascii=False))
        sys.exit(1)


if __name__ == "__main__":
    main()
