// Какие игроки раскрыты (показана строка статистики) и кнопки «+» / «−».
// Раскрытие хранится отдельно для состава ('r') и для свободных агентов ('f'): один и тот же игрок
// может быть в обоих списках, и раскрытие в одном не должно открывать другой.
class StatsToggle {
  constructor() { this.open = new Set(); }

  key(name, ctx) { return ctx + '|' + name; }

  has(name, ctx) { return this.open.has(this.key(name, ctx)); }

  toggle(name, ctx) {
    const k = this.key(name, ctx);
    this.open.has(k) ? this.open.delete(k) : this.open.add(k);
  }

  allOpen(names, ctx) { return names.length > 0 && names.every(n => this.has(n, ctx)); }

  /** Раскрыть всех из списка, а если все уже раскрыты, свернуть. */
  toggleAll(names, ctx) {
    const wasAllOpen = this.allOpen(names, ctx);
    names.forEach(n => wasAllOpen ? this.open.delete(this.key(n, ctx)) : this.open.add(this.key(n, ctx)));
  }

  /** Кнопка «+» / «−» рядом с именем. */
  buttonHtml(name, ctx) {
    return `<button type="button" class="sx" data-a="stat" data-c="${ctx}" data-name="${Html.escapeAttr(name)}" title="Статистика сезона">${this.has(name, ctx) ? '−' : '+'}</button>`;
  }

  /** Подписи кнопок «Раскрыть/Свернуть статы всех». */
  updateAllButtons(rosterNames, agentNames) {
    const label = (names, ctx) => this.allOpen(names, ctx) ? 'Свернуть статы всех' : 'Раскрыть статы всех';
    const r = Html.byId('openRoster'), f = Html.byId('openFA');
    if (r) r.textContent = label(rosterNames, 'r');
    if (f) f.textContent = label(agentNames, 'f');
  }
}
