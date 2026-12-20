# Progress — Пекарня 2048

## Реализовано
- Создана папка проекта D:\gwengame
- Создан файл .clinerules с правилами проекта
- Создана папка memory-bank/ с шаблонами всех файлов
- Локальный git-репозиторий инициализирован, первый коммит 9a3e24c
- Remote origin привязан к github.com/mckotello/margo-world-tour.git
- Memory Bank обновлён под реальный стек игры (не интернет-магазин)
- Tech stack подтверждён: vanilla JS (ES модули), HTML5, CSS3, Python 3.13

## В разработке
- Графика в едином стиле: 13 SVG-иконок тайлов (v2–v8192) в assets/icons/output/ — thick dark outline, glossy cartoon, тёплая палитра пекарни
- Style Reference: assets/gfx/STYLE_REFERENCE.md с промптами для Midjourney/GPT Image и инструкцией по Image-to-Image
- Пайплайн генерации иконок: tools/process_icons.py (rembg + нарезка сетки 3×3/4×4 с хромакей-фона)
- Juice-эффекты: spring bounce (springPop), звёздочки/искры (stars в effects.js), HapticFeedback через Telegram WebApp, звук «чпок» с повышением тональности на комбо (comboCount в audio.js)
- Вкладка «Задания» (js/ui/tasks.js): 10 заданий с прогрессом, наградами, кнопкой «Забрать всё»
- Push-стиль уведомления (js/ui/push.js): входящие сообщения-бонусы с коудауном
- Правило 1 хода (эмоциональное спасение): при game-over один шанс использовать спасение (useRescue в hud.js)
- Виральная петля «Помощь друга» (helpFriend в hud.js): сброс таймера печи через приглашение друга вместо рефералки

## Планируется
- Замена эмодзи-тайлов на сгенерированные нейросетью иконки из assets/icons/output/
- Синхронизация с GitHub (требуется аутентификация)
- Тестирование на реальных устройствах (TWA в Telegram)

## История изменений
- 2026-12-06: Инициализация проекта «Пекарня 24» в D:\gwengame
- 2026-12-06: Memory Bank обновлён под игровой стек (HTML/JS/CSS, vanilla)
- 2026-12-20: Доработка графики, Juice, монетизации и соцмеханик
