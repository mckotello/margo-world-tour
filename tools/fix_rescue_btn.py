path = 'D:/gwengame/index.html'
with open(path, 'r', encoding='utf-8') as f:
    c = f.read()
c = c.replace(
    '<button class="mbtn ghost" onclick="$(\' #rescueModal\').classList.remove(\'show\')">Пусть будет конец</button>',
    '<button class="mbtn ghost" onclick="document.getElementById(\'rescueModal\').classList.remove(\'show\')">Пусть будет конец</button>'
)
with open(path, 'w', encoding='utf-8') as f:
    f.write(c)
print('Rescue modal button fixed')
