// План одной недели: состав с добавлениями, сбросами и IR. Хранится в localStorage.
class WeekPlan {
  constructor(players = []) { this.players = players; }

  /** Текущий состав с ESPN. Игроки, пришедшие в течение недели, считаются с даты прихода;
   *  убранные на этой неделе (drops) остаются в списке «призраками» до дня сброса. */
  static fresh(roster, weekStart, drops = []) {
    return new WeekPlan([...roster.map(p => ({
      ...p, ir0: p.ir, from: (p.acq && p.acq > weekStart) ? p.acq : undefined, added: false, dropped: false,
    })), ...drops.map(g => ({ ...g }))]);
  }

  /** Добавляет в сохранённый план убранных игроков, которых в нём ещё нет. */
  withDrops(drops) {
    drops.forEach(g => { if (!this.players.some(p => p.name === g.name)) this.players.push({ ...g }); });
    return this;
  }

  static fromJSON(o) { return o && o.players ? new WeekPlan(o.players) : null; }

  toJSON() { return { players: this.players }; }

  // --- выборки ---
  get kept() { return this.players.filter(p => !p.dropped); }
  get active() { return this.kept.filter(p => !p.ir); }
  get irPlayers() { return this.kept.filter(p => p.ir); }
  get plannedAdds() { return this.players.filter(p => p.added && !p.dropped).length; }

  has(name) { return this.players.some(p => p.name === name && !p.dropped); }

  // --- действия ---
  add(pool, week, today) {
    if (!pool || this.has(pool.name)) return;
    this.players.push({
      name: pool.name, id: pool.id, pos: pool.pos, team: pool.team, ir: false, ir0: false,
      added: true, dropped: false, wv: pool.wv, from: week.addFrom(pool, today), edit: 'from',
    });
  }

  drop(i, week, today) {
    const p = this.players[i];
    p.dropped = true; p.dropFrom = week.defaultDay(today); p.edit = 'drop';
  }

  undrop(i) {
    const p = this.players[i];
    p.dropped = false; delete p.dropFrom;
    if (p.edit === 'drop') delete p.edit;
  }

  /** Отмена добавления: убирает игрока из плана совсем. */
  remove(i) { this.players.splice(i, 1); }

  toggleIR(i, week, today) {
    const p = this.players[i];
    if (!p.irAt) { p.ir0 = p.ir; p.irAt = week.defaultDay(today); }
    p.ir = !p.ir;
    if (p.ir === p.ir0) { delete p.irAt; if (p.edit === 'ir') delete p.edit; } else p.edit = 'ir';
  }

  /** Ставит дату для того, что игрок «редактирует» сейчас (добавление, сброс или IR). */
  setDay(i, iso) {
    const p = this.players[i];
    if (!p || !p.edit) return;
    if (p.edit === 'from') p.from = iso;
    else if (p.edit === 'drop') p.dropFrom = iso;
    else if (p.edit === 'ir') p.irAt = iso;
  }
}
