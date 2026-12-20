path = 'D:/gwengame/js/main.js'
with open(path, 'r', encoding='utf-8') as f:
    c = f.read()
markers = ['tasks.js', 'renderTasks()', 'initTasks()', 'registerTaskHooks(hooks)', 'tasksBtn', 'tasksBack']
for m in markers:
    print(m + ': ' + ('FOUND' if m in c else 'MISSING'))
print()
idx = c.find('function renderAll()')
print(c[idx:idx+350])
