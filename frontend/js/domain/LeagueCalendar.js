// Календарь матчей лиги: даты каждого матча и подбор недель для вкладок.
class LeagueCalendar {
  /** @param matchups массив [номер, начало, конец] */
  constructor(matchups) {
    this.matchups = matchups;
    this.byStart = {};
    matchups.forEach(m => { this.byStart[m[1]] = { id: m[0], end: m[2] }; });
  }

  end(weekStart) { return this.byStart[weekStart].end; }

  matchupId(weekStart) { return this.byStart[weekStart] ? this.byStart[weekStart].id : null; }

  /** Календарная длина матча в днях (не путать с числом игровых дней). */
  lengthOf(weekStart) { return DateUtil.daysBetween(weekStart, this.end(weekStart)) + 1; }

  rangeLabel(weekStart) { return DateUtil.formatRange(weekStart, this.end(weekStart)); }

  /** Начала матчей, которые показываем: с текущего, не дальше конца данных. */
  weeksFrom(today, count, dataEnd) {
    let i = this.matchups.findIndex(m => today <= m[2]);
    if (i < 0) i = Math.max(0, this.matchups.length - count);
    return this.matchups.slice(i, i + count).filter(m => m[2] <= dataEnd).map(m => m[1]);
  }

  /** Неделя из списка, в которую попадает дата. */
  weekContaining(iso, weeks) {
    return weeks.find(w => iso >= w && iso <= this.end(w));
  }
}
