path = 'D:/gwengame/js/hud.js'
with open(path, 'r', encoding='utf-8') as f:
    c = f.read()

old = '''export function showOver() {
  SND.lose();
  $(" #overScore").textContent = fmt(runtime.main.score);
  $(" #overModal").classList.add("show");
}'''

new = '''export function showOver() {
  // Правило 1 хода: эмоциональное спасение — один шанс избежать проигрыша
  if (!S.rescueUsed) {
    S.rescueUsed = true;
    save();
    $(" #rescueModal").classList.add("show");
    return;
  }
  SND.lose();
  $(" #overScore").textContent = fmt(runtime.main.score);
  $(" #overModal").classList.add("show");
}

export function useRescue() {
  const main = runtime.main;
  $(" #rescueModal").classList.remove("show");
  const tiles = main.tiles.filter((t) => !t.dead);
  if (tiles.length) {
    const oldest = tiles.sort((a, b) => b.v - a.v)[0];
    main.grid[oldest.r][oldest.c] = null;
    main.tiles = main.tiles.filter((t) => t !== oldest);
    oldest.el.remove();
    main.spawn();
    main.animating = false;
    main.over = false;
    toast("🆘 Спасено! Используй последний ход мудро.", "green");
    SND.charge();
  }
  renderOven();
  renderTapStats();
  save();
}'''

if old in c:
    c = c.replace(old, new)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(c)
    print('showOver updated OK')
else:
    print('Pattern not found')
    idx = c.find('export function showOver')
    if idx >= 0:
        print(repr(c[idx:idx+200]))
