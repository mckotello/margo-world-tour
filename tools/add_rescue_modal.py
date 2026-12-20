path = 'D:/gwengame/index.html'
with open(path, 'r', encoding='utf-8') as f:
    c = f.read()

old = '<div class="modal" id="confirmModal">'
new = '''<div class="modal" id="rescueModal"><div class="mbox"><span class="big">🆘</span><h3>Кухня в кризисе!</h3>
  <p>Доска забита, но у тебя есть <b>один шанс на спасение</b> (Правило 1 хода).<br>
  Я уберу самую старшую плитку и освобожу место — используй последний ход мудро.</p>
  <button class="mbtn" onclick="useRescue()">Использовать спасение</button>
  <button class="mbtn ghost">Пусть будет конец</button>
</div></div>

<div class="modal" id="confirmModal">'''

if old in c:
    c = c.replace(old, new)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(c)
    print('Rescue modal added OK')
else:
    print('Pattern not found')
