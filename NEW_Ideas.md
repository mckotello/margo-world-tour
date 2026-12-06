# Новые идеи — «Пекарня 2048»

> Сборник идей от сообщества и пользователей, добавленный в проект.
> Эти идеи поступают дополнительно к основному списку в IDEAS.md.

---

## 📌 Новые идеи от сообщества (из IDEAS.docx)

Систематизированный список идей с последовательными номерами для отслеживания.

| # | Идея | Статус | Приоритет | Файлы |
|---|------|--------|-----------|-------|
| **1** | **Дуэль (Düelle zwischen zwei Spielern)** | ⬜ Не begun | 🟡 Средний | `js/duel.js`, `js/magic.js`, `js/board.js` |
| **2** | **Викторины – Quizze im Zeitraum** (например, раз в месяц) | ⬜ Не begun | 🟡 Средний | `js/events.js`, `js/data.js`, `index.html` |
| **3** | **Карта с городами и локациями** | ⬜ Не begun | 🟢 Низкий | `js/map.js`, `js/data.css` |
| **4** | **Ангелки-дарители на карте** (тап для получения подарков) | ⬜ Не begun | 🟢 Низкий | `js/map.js`, `js/events.js` |
| **5** | **Свои рецепты блюд** (создание и оценка посетителями) | ⬜ Не begun | 🟡 Средний | `js/recipes.js`, `js/data.js`, `index.html` |
| **6** | **Нанимать управляющего** (докупает столики, крафтит предметы, улучшения) | ⬜ Не begun | 🟡 Средний | `js/manager.js`, `js/shop.js`, `js/data.js` |
| **7** | **Персонал: официант и уборщик** | ⬜ Не begun | 🟢 Низкий | `js/staff.js`, `js/economy.js` |
| **8** | **Кристаллы** (новая премиум-валюта, за деньги или реклама) | ⬜ Не begun | 🟡 Средний | `js/economy.js`, `js/data.js`, `js/shop.js`, `js/hud.js` |
| **9** | **Квесты и достижения** (задания типа "слить 10 раз", "достичь 2048") | ⬜ Не begun | 🟡 Средний | `js/quests.js`, `js/data.js`, `js/main.js` |
| **10** | **Единый арт-стиль тайлове** (SVG вместо эмодзи - из основного списка) | ⬜ Не begun | 🟢 Низкий | `js/board.js`, `css/style.css` |

---

## 📋 Как обрабатывать новые идеи

### Процесс обработки и интеграции:

1. **Provisional Registration**: Neue Idee sofort in separates Dokument erfassen (diese Datei)
2. **Prioritätsbewertung**: Jede Idee wird auf Dringlichkeit und Umsetzbarkeit geprüft
3. **Integration**: Geeignete Ideen werden in IDEAS.md Hauptliste mit Status ⬜ / 🔄 / ✅ aufgenommen
4. **Verfolgung**: Fortschritt wird in TASK_LOG.md protokolliert

### Приоритетная шкала:
- 🟢 **Низкий**: Можно реализовать позже, low effort
- 🟡 **Средний**: Важно для геймплея, medium effort
- 🔴 **Высокий**: Критично для основного геймплея, high effort

---

## 🔄 Migration Path: Von IDEAS.docx nach IDEAS.md

### Пошаговое руководство:

1. **Идеи aus .docx lesen und categorisieren** – Прочитать все идеи из исходного документа
2. **Duplikate mit existente Liste in IDEAS.md prüfen** – Проверить на дубликаты в основном списке
3. **Neue Ideen in entsprechende Prioritätssektion einsortieren** – Отсортировать новые идеи по приоритету
4. **Status initial auf ⬜ Не begun setzen** – Установить начальный статус
5. **Verantwortliche Dateien dokumentieren** – Записать какие файлы потребуются для реализации
6. **Bei Umsetzung Status auf ✅ Erledigt aktualisieren und Commit-Link hinzufügen** – Обновить статус при реализации

### Legacy Support:

- **IDEAS.docx**: Ursprungsdokument — архивировать после миграции
- **NEW_Ideas.md**: Эта файл作为 laufender Sammelpunkt für zukünftige Beiträge (running collection point for future contributions)
- **IDEAS.md**: Авторитетная источник для Projektstatus и Implementierung

---

## ⚠️ Legacy Notes

- **Duplicate Check**: Idea №1 "Дуэль" из .docx перенесена в раздел 🟡 Средний приоритет IDEAS.md
- **Numbering**: Sequential numbering в этой файле служит только для отслеживания (sequential numbering for tracking only)
- **Status Updates**: При реализации идеи обновить статус в этой таблице с ⬜ на ✅ или 🔄

---

*Последнее обновление: Автоматическая генерация из IDEAS.docx с систематизацией номеров*  
*Для новых вкладов: Добавлять в эту таблицу с последовательным номером и статусом ⬜*