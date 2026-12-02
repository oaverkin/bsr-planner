// Итог за день как в боксскоре ESPN (строка TOTALS): считаются игроки в слотах, без скамейки и IR.
// Строка игрока: полевые 16 значений (GP..DEF) или вратари 8 (GS..SV%), последним идёт номер слота.
class DayTotals {
  static isGoalieRow(a) { return a.length <= 9; }

  static slotOf(a) { return a[a.length - 1]; }

  /** Строки игроков, входящие в итог. Если слот неизвестен (старые данные), считаем все. */
  static counted(dayRows, goalie) {
    return Object.values(dayRows || {}).filter(a =>
      DayTotals.isGoalieRow(a) === goalie && DayTotals.slotOf(a) !== BENCH_SLOT_ID && DayTotals.slotOf(a) !== IR_SLOT_ID);
  }

  /**
   * @param dayRows { имя: [статы..., слот] } за один день
   * @param goalie true для вратарей
   * @returns { count, values } значения в порядке колонок (у полевых без GP), или null, если считать нечего
   */
  static compute(dayRows, goalie) {
    const rows = DayTotals.counted(dayRows, goalie);
    if (!rows.length) return null;
    const sum = i => rows.reduce((t, a) => t + (+a[i] || 0), 0);
    if (goalie) {
      const ga = sum(2), sv = sum(3), min = sum(5);
      return { count: rows.length, values: [sum(0), sum(1), ga, sv, sum(4), min, min ? ga * 60 / min : 0, sv + ga ? sv / (sv + ga) : 0] };
    }
    const values = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(sum);       // G A PTS +/- PIM PPP SHP GWG SHFT
    values.push(sum(10) / rows.length);                          // ATOI: среднее
    [11, 12, 13, 14, 15].forEach(i => values.push(sum(i)));     // HAT SOG HIT BLK DEF
    return { count: rows.length, values };
  }
}
