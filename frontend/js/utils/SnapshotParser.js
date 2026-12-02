// Разбор встроенного снимка данных (текстовые таблицы) в объекты.
class SnapshotParser {
  /** Расписание: даты 2026 года записаны как ММДД, 2027 года — полностью. */
  static expandTeams(o) {
    const r = {};
    for (const k in o) {
      r[k] = [o[k][0], o[k][1].map(x => x.length === 4 ? '2026-' + x.slice(0, 2) + '-' + x.slice(2) : x)];
    }
    return r;
  }

  static rows(text, make) {
    return text.split('\n').filter(line => line.trim()).map(line => make(line.split('|')));
  }

  static roster(text) {
    return SnapshotParser.rows(text, a => ({ name: a[0], pos: +a[1], team: +a[2], ir: a[3] === '1', acq: a[4] || '' }));
  }

  static freeAgents(text) {
    return SnapshotParser.rows(text, a => ({ name: a[0], pos: +a[1], team: +a[2], own: +a[3], inj: a[4], wv: a[5] === '1' }));
  }

  /** Убранные на этой неделе: имя|позиция|команда|дата сброса. */
  static drops(text) {
    return SnapshotParser.rows(text, a => ({ name: a[0], pos: +a[1], team: +a[2], date: a[3] }));
  }

  /** «имя|1,2,3» → { имя: [1,2,3] } */
  static stats(text) {
    const o = {};
    text.split('\n').forEach(line => {
      const i = line.lastIndexOf('|');
      if (i > 0) o[line.slice(0, i)] = line.slice(i + 1).split(',').map(Number);
    });
    return o;
  }
}

const expandTeams = SnapshotParser.expandTeams; // нужна файлу data/snapshot.js
