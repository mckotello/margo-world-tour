# 🎨 Style Reference — Пекарня 2048 (Пекарня 24)

## Концепт
Единый стиль всех иконок выпечки/блюд: **2D casual isometric + glossy cartoon UI**, thick dark outline (толстая тёмная обводка), чтобы предметы не сливались с фоном доски. Палитра тёплая: карамель, клубника, фисташка, золото, мятный.

## Эталонная иконка (Style Reference)
Сгенерируйте **1 эталонную иконку** primeiro, затем используйте её как Style Reference / Image-to-Image для остальных 30–50 иконок, чтобы избежать «винегря» стилей.

### Промпт для эталонной иконки (Midjourney / GPT Image / бесплатные генераторы)

```
A single cute casual game icon of a golden croissant, 2D casual isometric style, glossy cartoon UI, thick dark outline, thick black stroke around the object, soft drop shadow, centered on solid bright green chroma key background #00FF00, flat lighting, vibrant colors, warm bakery palette, high readability, no text, no watermark, 1024x1024, clean edges --style raw --stylize 250
```

**Ключевые параметры:**
- `thick dark outline` — толстая обводка вокруг предмета
- `solid bright green chroma key background #00FF00` — для легкого удаления фона
- `centered` — предмет по центру, одинаковые пропорции
- `no text, no watermark`

### Промпт для остальных иконок (Image-to-Image / Style Ref)

```
Same style as the reference icon: [ITEM NAME], 2D casual isometric, glossy cartoon UI, thick dark outline, thick black stroke, soft drop shadow, centered on solid bright green chroma key background #00FF00, flat lighting, vibrant warm bakery colors, high readability, no text, no watermark, 1024x1024 --style reference [PATH_TO_REFERENCE] --iw 1.5
```

## Пакетная генерация (сетка)
Просите нейросеть рисовать **не по одной иконке, а сеткой 3×3 или 4×4** на одном хромакей-фоне — это в 4 раза быстрее и сохраняет одинаковые пропорции и освещение всех уровней эволюции предмета.

Пример промпта для сетки 3×3:
```
A 3x3 grid of 9 cute bakery game icons on solid bright green chroma key background #00FF00: [item level 1], [item level 2], ... [item level 9]. 2D casual isometric, glossy cartoon UI, thick dark outline, thick black stroke, flat lighting, warm bakery palette, centered cells, equal spacing, no text, no watermark, 2048x2048
```

## Нарезка и удаление фона
Запустите скрипт `tools/process_icons.py`:

```bash
# Установить зависимости
pip install rembg pillow

# Обработать один файл
python tools/process_icons.py --input assets/icons/source/sheet.png --output assets/icons/output --grid 3 3

# Обработать всю папку source
python tools/process_icons.py --input-dir assets/icons/source --output-dir assets/icons/output --grid 4 4
```

Скрипт:
1. Удаляет хромакей-фон (зелёный/синий) через `rembg`
2. Нарезает лист на отдельные PNG с прозрачностью
3. Сохраняет в `assets/icons/output/` с именами по уровням

## Соответствие иконок к значениям тайлов (data.js / board.js)
| Значение | Предмет | Эмодзи (заглушка) |
|----------|---------|-------------------|
| 2 | Колосок | 🌾 |
| 4 | Мука | ⚪ |
| 8 | Тесто | 🥣 |
| 16 | Круассан | 🥐 |
| 32 | Багет | 🥖 |
| 64 | Капкейк | 🧁 |
| 128 | Торт | 🍰 |
| 256 | Праздн. торт | 🎂 |
| 512 | Шоко-фонтан | 🍫 |
| 1024 | Свадебн. торт | 💒 |
| 2048 | Серебр. слиток | 🥈 |
| 4096 | Золотой слиток | 🥇 |
| 8192 | Алмаз. десерт | 💎 |

## Временные SVG-заглушки
Пока нейросетевые иконки не готовы, игра использует встроенные SVG в `js/board.js` (FLOUR, DOUGH, CROISSANT) и Twemoji эмодзи. После генерации замените `img.src = emojiSvg(em)` в `board.js` на пути к `assets/icons/output/v2.png` и т.д.