// Расписание игр команд НХЛ по датам (ET).
class Schedule {
  /** @param teams { id команды: [аббревиатура, [даты игр]] } */
  constructor(teams) {
    this.teams = teams;
    this.allDates = new Set();
    for (const k in teams) teams[k][1].forEach(d => this.allDates.add(d));
  }

  abbr(teamId) { return (this.teams[teamId] || ['?'])[0]; }

  gameDates(teamId) { return (this.teams[teamId] || ['?', []])[1]; }

  /** Номера дней недели (индексы в week.days), когда команда играет. */
  gameIndexes(teamId, week) {
    const dates = this.gameDates(teamId), r = [];
    week.days.forEach((d, i) => { if (dates.includes(d.iso)) r.push(i); });
    return r;
  }

  hasAnyGame(iso) { return this.allDates.has(iso); }
}
