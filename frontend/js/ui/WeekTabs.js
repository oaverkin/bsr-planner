// Вкладки недель: «Текущая», «Следующая», «Через 2 нед.»...
class WeekTabs {
  constructor(app) { this.app = app; }

  render() {
    const a = this.app, cur = a.weeks.findIndex(w => a.today >= w && a.today <= a.calendar.end(w));
    Html.byId('weeks').innerHTML = a.weeks.map((w, i) => {
      const label = cur < 0 ? 'Неделя ' + (i + 1) : i === cur ? 'Текущая' : i === cur + 1 ? 'Следующая' : 'Через ' + (i - cur) + ' нед.';
      return `<button type="button" role="tab" aria-selected="${w === a.week.start}" class="${w === a.week.start ? 'on' : ''}" data-w="${w}">${label}<small>${a.calendar.rangeLabel(w)} · ${a.limits.gameDays(w)} игр. дн. · лимит ${a.limits.limit(w)}</small></button>`;
    }).join('');
  }
}
