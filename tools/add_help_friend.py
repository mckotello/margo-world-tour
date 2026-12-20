path = 'D:/gwengame/js/hud.js'
with open(path, 'r', encoding='utf-8') as f:
    c = f.read()

old = '''    cl.className = "chargeline cd";
    cl.innerHTML = `⏳ Остывание: ещё <b>${S.ovenCd}</b> тапов — колоски 🌾. Слей новый ранг, чтобы зарядить печь снова`;'''

new = '''    cl.className = "chargeline cd";
    cl.innerHTML = `⏳ Остывание: ещё <b>${S.ovenCd}</b> тапов — колоски 🌾. <br>
      <button class="mbtn" style="margin-top:6px;padding:6px 12px;font-size:11px" onclick="helpFriend()">🤖 Попросить друга помочь — сбросить таймер</button>`;'''

if old in c:
    c = c.replace(old, new)
    c += '''

export function helpFriend() {
  // Виральная петля «Помощь друга»: вместо рефералки — блокировка прогресса
  if (S.ovenCd > 0) {
    S.ovenCd = 0;
    SND.coin();
    toast("🤝 Друг помог! Таймер печи сброшен мгновенно.", "green");
    const link = location.origin + location.pathname + "?help=1&from=" + encodeURIComponent(S.playerName || "друг");
    toast("Ссылка для друга: " + link, "gold");
    save();
    renderOven();
  }
}
window.helpFriend = helpFriend;
'''
    with open(path, 'w', encoding='utf-8') as f:
        f.write(c)
    print('Help friend added OK')
else:
    print('Pattern not found in renderOven')
    idx = c.find('Остывание')
    if idx >= 0:
        print(repr(c[idx:idx+200]))
