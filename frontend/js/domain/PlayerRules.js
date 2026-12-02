// Правила для игрока в плане недели: позиция, в составе ли в этот день, в IR ли.
class PlayerRules {
  /** F, D или G для распределения по слотам. */
  static group(p) {
    return p.pos === GOALIE_ID ? 'G' : p.pos === DEFENSEMAN_ID ? 'D' : 'F';
  }

  /** В составе ли игрок в этот день (учитываются «с какого дня» и «убран с дня»). */
  static presentOn(p, iso, weekFirstIso) {
    return !((p.from && iso < p.from) || (p.dropped && iso >= (p.dropFrom || weekFirstIso)));
  }

  /** В IR ли игрок в этот день. */
  static isIR(p, iso) {
    return p.irAt ? (iso >= p.irAt ? !!p.ir : !!p.ir0) : !!p.ir;
  }
}
