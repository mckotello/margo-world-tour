path = "D:/gwengame/js/hud.js"
with open(path, "r", encoding="utf-8") as f:
    c = f.read()

old = """export function useRescue() {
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
    toast('🆘 Спасено! Используй последний ход мудро.', "green");
    SND.charge();
  }
  renderOven();
  renderTapStats();
  save();
}"""

new = """export function useRescue() {
  const main = runtime.main;
  $(" #rescueModal").classList.remove("show");
  // Сначала проверяем, есть ли возможные рецепты для выпечки
  const recipe = findBakingRecipe(main.tiles);
  if (recipe && confirm("🍰 Найден рецепт! Испечь эти ингредиенты в печь?")) {
    // Убираем ингредиенты и даем результат
    main.tiles = main.tiles.filter((t) => !(t.v === recipe.v1 || t.v === recipe.v2) && !t.dead);
    main.spawn(recipe.resultV);
    toast("🍰 Выпечка готова!" + (recipe.resultV >= 128 ? " — новый ранг!" : ""), "green");
    SND.charge();
    renderOven();
    renderTapStats();
    save();
    return;
  }
  // Обычное спасание: удаляем одну плитку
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
}

function findBakingRecipe(tiles) {
  // Используем цепочки городов для поиска рецептов
  if (!S.city || S.city >= CITIES.length) return null;
  const cityIndex = S.city;
  const cityChain = CITIES[cityIndex].chain;
  const tileEmojis = tiles.filter((t) => !t.dead).map((t) => {
    const [em, nm] = homeInfo(t.v);
    return { em, v: t.v };
  }).filter((x) => x.em && x.v >= 2 && x.v <= 64);
  
  if (tileEmojis.length < 2) return null;
  
  // Ищем пары эмодзи в цепочке города
  for (let i = 0; i < tileEmojis.length - 1; i++) {
    for (let j = i + 1; j < tileEmojis.length; j++) {
      const em1 = tileEmojis[i].em;
      const em2 = tileEmojis[j].em;
      for (const ingredient of cityChain) {
        const parts = ingredient.split("|");
        if (parts.includes(em1) && parts.includes(em2)) {
          const v1 = tileEmojis[i].v;
          const v2 = tileEmojis[j].v;
          return { v1, v2, resultV: Math.max(v1, v2) * 2 };
        }
      }
    }
  }
  return null;
}"""

if old in c:
    c = c.replace(old, new)
    with open(path, "w", encoding="utf-8") as f:
        f.write(c)
    print("SUCCESS: useRescue enhanced with baking recipes!")
else:
    print("Pattern not found - trying fallback")
    old2 = 'toast("🆘 Спасено! Используй последний ход му드로." , "green");'
    if old2 in c:
        c = c.replace(old2, 'toast("🆘 Спасено! Используй последний ход мудро." , "green");\n  # recipe baking')
        with open(path, "w", encoding="utf-8") as f:
            f.write(c)
        print('Fallback applied')
