import re

path = 'D:/gwengame/js/main.js'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add import for tasks after lounge.js import
content = content.replace(
    'import { initLounge, renderLounge } from "./lounge.js";',
    'import { initLounge, renderLounge } from "./lounge.js";\nimport { initTasks, renderTasks, registerTaskHooks } from "./ui/tasks.js";'
)

# 2. Add renderTasks() to renderAll()
content = content.replace(
    '  renderLounge();\n  updateAfford();',
    '  renderLounge();\n  renderTasks();\n  updateAfford();'
)

# 3. Add initTasks() after initLounge()
content = content.replace(
    '  initLounge();\n\n  buildWheel();',
    '  initLounge();\n  initTasks();\n  registerTaskHooks(hooks);\n\n  buildWheel();'
)

# 4. Add tasks tab switching before the resize listener
resize_marker = 'addEventListener("resize", () => {'
tab_code = '''  // Tasks tab switching
  $("#tasksBtn").onclick = () => {
    document.body.classList.remove("room","atlas","lounge","tasks");
    document.body.classList.add("tasks");
    $("#app").style.display = "none";
    $("#roomView").style.display = "none";
    $("#mapView").style.display = "none";
    $("#loungeView").style.display = "none";
    $("#tasksView").style.display = "block";
    renderTasks();
  };
  $("#tasksBack").onclick = () => {
    document.body.classList.remove("tasks");
    $("#app").style.display = "";
    $("#tasksView").style.display = "none";
    renderAll();
  };

'''
content = content.replace(resize_marker, tab_code + resize_marker)

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)

print('main.js updated successfully')

with open(path, 'r', encoding='utf-8') as f:
    c = f.read()
for marker in ['tasks.js', 'renderTasks()', 'initTasks()', 'tasksBtn', 'tasksBack']:
    print(f'  {marker}: {"FOUND" if marker in c else "MISSING"}')
