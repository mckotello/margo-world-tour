#!/usr/bin/env python3
"""
Пакетная обработка иконок для Пекарни 2048.
Удаляет хромакей-фон (rembg) и нарезает сетку 3x3 / 4x4 на отдельные PNG с прозрачностью.

Требования:
    pip install rembg pillow

Использование:
    python tools/process_icons.py --input assets/icons/source/sheet.png --output assets/icons/output --grid 3 3
    python tools/process_icons.py --input-dir assets/icons/source --output-dir assets/icons/output --grid 4 4
"""

import argparse
import os
import sys
from pathlib import Path

try:
    from rembg import remove
    from PIL import Image
except ImportError as e:
    print(f"Ошибка: не установлены зависимости ({e})")
    print("Установите: pip install rembg pillow")
    sys.exit(1)


def remove_bg(input_path: Path, output_path: Path):
    """Удаляет фон через rembg и сохраняет PNG с прозрачностью."""
    with open(input_path, "rb") as f:
        input_data = f.read()
    output_data = remove(input_data)
    with open(output_path, "wb") as f:
        f.write(output_data)


def slice_grid(image_path: Path, output_dir: Path, cols: int, rows: int, prefix: str = "v"):
    """
    Нарезает лист на grid cols x rows.
    Сохраняет файлы: prefix2.png, prefix4.png, ... (по степени двойки: 2,4,8,16...)
    """
    img = Image.open(image_path).convert("RGBA")
    w, h = img.size
    cell_w = w // cols
    cell_h = h // rows

    output_dir.mkdir(parents=True, exist_ok=True)

    # Последовательность значений тайлов в игре: 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096, 8192
    values = [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096, 8192]

    count = 0
    for r in range(rows):
        for c in range(cols):
            if count >= len(values):
                break
            left = c * cell_w
            top = r * cell_h
            right = left + cell_w
            bottom = top + cell_h
            cell = img.crop((left, top, right, bottom))

            val = values[count]
            out_path = output_dir / f"{prefix}{val}.png"
            cell.save(out_path, "PNG")
            print(f"  Сохранено: {out_path} (value={val})")
            count += 1

    return count


def process_single(input_path: Path, output_dir: Path, cols: int, rows: int):
    """Обрабатывает один файл: убирает фон, затем нарезает."""
    print(f"[1/2] Удаляю фон: {input_path.name}")
    tmp_no_bg = output_dir / f"_tmp_nobg_{input_path.stem}.png"
    remove_bg(input_path, tmp_no_bg)

    print(f"[2/2] Нарезаю сетку {cols}x{rows}: {tmp_no_bg.name}")
    n = slice_grid(tmp_no_bg, output_dir, cols, rows)
    tmp_no_bg.unlink(missing_ok=True)
    print(f"Готово: {n} иконок.\n")


def main():
    parser = argparse.ArgumentParser(description="Обработка иконок Пекарни 2048")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--input", type=Path, help="Один исходный файл (лист с сеткой)")
    group.add_argument("--input-dir", type=Path, help="Папка с исходными листами")
    parser.add_argument("--output", type=Path, default=Path("assets/icons/output"),
                        help="Папка для результата (по умолчанию assets/icons/output)")
    parser.add_argument("--output-dir", type=Path, help="Синоним для --output")
    parser.add_argument("--grid", type=int, nargs=2, metavar=("COLS", "ROWS"),
                        default=[3, 3], help="Размер сетки (по умолчанию 3 3)")
    args = parser.parse_args()

    output_dir = args.output_dir or args.output
    cols, rows = args.grid

    if args.input:
        process_single(args.input, output_dir, cols, rows)
    elif args.input_dir:
        output_dir.mkdir(parents=True, exist_ok=True)
        files = sorted(args.input_dir.glob("*.png")) + sorted(args.input_dir.glob("*.jpg")) + sorted(args.input_dir.glob("*.webp"))
        if not files:
            print("Не найдено исходных файлов в", args.input_dir)
            sys.exit(1)
        for f in files:
            print(f"\n=== Обработка: {f.name} ===")
            process_single(f, output_dir, cols, rows)
        print(f"\nВсе иконки сохранены в: {output_dir.resolve()}")


if __name__ == "__main__":
    main()