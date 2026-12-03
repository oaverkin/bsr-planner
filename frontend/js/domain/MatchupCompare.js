// Сравнение с соперником по дням матча: сколько игроков играет в слотах и сколько сидит на скамейке.
// Прошедшие дни — как было (расстановки из боксскора ESPN), сегодня у соперника — его текущая расстановка,
// будущие дни — его состав на сегодня в лучшей расстановке. Свои дни считаются по плану недели.
// IR не учитывается вовсе. Травмированный вне IR (OUT, IR, SUSP) не играет и попадает на скамейку; DTD играет.
class MatchupCompare {
  constructor(data, calendar, today) {
    this.data = data;
    this.calendar = calendar;
    this.today = today;
  }

  /** Соперник в матче недели: { id, name, roster } или null, если данных нет. */
  opponentOf(weekStart) {
    const op = this.data.opp, id = op.m[String(this.calendar.matchupId(weekStart))];
    const t = id != null && op.t[String(id)];
    return t ? { id: String(id), name: t.n, roster: t.r } : null;
  }

  /**
   * Дни недели: [{ iso, past, today, me: сторона, op: сторона }]; null, если соперник неизвестен.
   * Сторона: { sk, g, benchSk, benchG, names: [{ name, why }] }, why: bench | inj | over | g3.
   */
  days(week, plan) {
    const opp = this.opponentOf(week.start);
    if (!opp) return null;
    const calc = new SlotCalculator(week, this.data), me = String(this.data.teamId);
    return week.days.map((day, d) => {
      const past = this.data.opp.p[day.iso] || {};
      const mine = day.iso < this.today && past[me]
        ? this._fromLineup(past[me], day.iso) : this._fromPlan(calc, plan.players, d);
      let theirs;
      if (day.iso < this.today && past[opp.id]) theirs = this._fromLineup(past[opp.id], day.iso);
      else if (day.iso === this.today) theirs = this._fromCurrent(opp.roster, day.iso);
      else theirs = this._fromBest(calc, opp.roster, day.iso, d);
      return { iso: day.iso, past: day.iso < this.today, today: day.iso === this.today, me: mine, op: theirs };
    });
  }

  /** Итог недели по сторонам: { me: {sk, g, bench}, op: {...} }. */
  static totals(days) {
    const sum = k => days.reduce((a, x) => ({
      sk: a.sk + x[k].sk, g: a.g + x[k].g, bench: a.bench + x[k].benchSk + x[k].benchG,
    }), { sk: 0, g: 0, bench: 0 });
    return { me: sum('me'), op: sum('op') };
  }

  static _side() { return { sk: 0, g: 0, benchSk: 0, benchG: 0, names: [] }; }

  _plays(team, iso) { return this.data.schedule.gameDates(team).includes(iso); }

  static _out(inj) { return NOT_PLAYING_INJURIES.includes(inj); }

  /** Свой день по плану: та же расстановка, что в таблице состава. */
  _fromPlan(calc, players, d) {
    const c = calc.day(players, d), s = MatchupCompare._side();
    s.sk = c.fF + c.fD + c.util; s.g = c.fG; s.benchSk = c.benchSk; s.benchG = c.benchG;
    if (c.benchSk) s.names.push({ name: null, why: 'over', n: c.benchSk });
    if (c.benchG) s.names.push({ name: null, why: 'g3', n: c.benchG });
    return s;
  }

  /** Прошедший день по боксскору: строки [имя, поз, команда, слот, сыграл]. */
  _fromLineup(rows, iso) {
    const s = MatchupCompare._side();
    rows.forEach(([name, pos, team, slot, played]) => {
      const g = pos === GOALIE_ID;
      if (slot === IR_SLOT_ID) return;
      if (slot === BENCH_SLOT_ID) {
        if (this._plays(team, iso)) { g ? s.benchG++ : s.benchSk++; s.names.push({ name, why: 'bench' }); }
      } else if (played) {
        g ? s.g++ : s.sk++;
      }
    });
    return s;
  }

  /** Сегодня у соперника: его текущая расстановка. Строки [имя, поз, команда, слот, травма]. */
  _fromCurrent(rows, iso) {
    const s = MatchupCompare._side();
    rows.forEach(([name, pos, team, slot, inj]) => {
      if (slot === IR_SLOT_ID || !this._plays(team, iso)) return;
      const g = pos === GOALIE_ID, out = MatchupCompare._out(inj);
      if (slot === BENCH_SLOT_ID) {
        g ? s.benchG++ : s.benchSk++;
        s.names.push({ name, why: out ? 'inj' : 'bench' });
      } else if (!out) {
        g ? s.g++ : s.sk++;
      }
    });
    return s;
  }

  /** Будущий день соперника: травмированные на скамейке, остальные в лучшей расстановке. */
  _fromBest(calc, rows, iso, d) {
    const s = MatchupCompare._side(), healthy = [];
    rows.forEach(([name, pos, team, slot, inj]) => {
      if (slot === IR_SLOT_ID || !this._plays(team, iso)) return;
      if (MatchupCompare._out(inj)) {
        pos === GOALIE_ID ? s.benchG++ : s.benchSk++;
        s.names.push({ name, why: 'inj' });
      } else {
        healthy.push({ name, pos, team, ir: false, added: false, dropped: false });
      }
    });
    const c = this._fromPlan(calc, healthy, d);
    s.sk = c.sk; s.g = c.g; s.benchSk += c.benchSk; s.benchG += c.benchG;
    s.names.push(...c.names);
    return s;
  }
}
