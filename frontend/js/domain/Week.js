// Одна неделя (матч): её дни и расчёты, привязанные к датам.
class Week {
  constructor(start, calendar) {
    this.start = start;
    this.end = calendar.end(start);
    this.rangeLabel = calendar.rangeLabel(start);
    this.days = Array.from({ length: calendar.lengthOf(start) }, (_, i) => {
      const iso = DateUtil.addDays(start, i), d = DateUtil.parse(iso);
      return { wd: WEEKDAYS[DateUtil.weekdayIndex(iso)], dom: d.getUTCDate(), month: d.getUTCMonth(), iso };
    });
  }

  get firstIso() { return this.days[0].iso; }
  get lastIso() { return this.days[this.days.length - 1].iso; }
  get title() { return 'Планировщик недели ' + this.rangeLabel; }

  contains(iso) { return iso >= this.firstIso && iso <= this.lastIso; }

  /** День по умолчанию для действия «с этого дня»: сегодня, если неделя идёт, иначе её начало. */
  defaultDay(today) { return this.contains(today) ? today : this.firstIso; }

  /** С какого дня считается добавленный игрок: сегодня, вейверы — с завтрашнего. */
  addFrom(player, today) {
    if (!this.contains(today)) return this.firstIso;
    return player.wv ? DateUtil.addDays(today, 1) : today;
  }

  /** Подпись дня для меток: «Чт 3». */
  dayLabel(iso) {
    const d = this.days.find(x => x.iso === iso);
    if (!d) return iso < this.firstIso ? 'нач.' : 'после';
    return d.wd + ' ' + d.dom;
  }
}
