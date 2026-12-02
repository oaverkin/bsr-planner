// Блок синхронизации с ESPN: кнопка, подписи, отчёт об изменениях и ручной режим.
class SyncPanel {
  constructor(app) { this.app = app; }

  /** Кнопка «Обновить данные с ESPN»: по локальной программе сразу, иначе открывает ручной режим. */
  onSyncButton() {
    if (this.app.live) { this.app.liveSync(false); return; }
    const box = Html.byId('syncBox');
    box.style.display = box.style.display === 'none' ? 'block' : 'none';
  }

  setBusy(busy) {
    const btn = Html.byId('syncBtn');
    btn.disabled = busy;
    btn.textContent = busy ? 'Загружаю с ESPN…' : 'Обновить данные с ESPN';
  }

  showError(message) { Html.byId('synced').textContent = 'Не удалось обновить: ' + message; }

  /** Подпись «Синхронизировано с ESPN …» после успешного обновления. */
  showSynced(ts) {
    const t = ts ? new Date(ts) : new Date();
    Html.byId('synced').textContent = 'Синхронизировано с ESPN ' + SyncPanel.formatTime(t);
  }

  /** Подпись про время снимка, пока нет синхронизации. */
  showStoredTime(ts) {
    if (ts) Html.byId('synced').textContent = 'Данные с ESPN от ' + SyncPanel.formatTime(new Date(ts));
  }

  /** Подпись про файл планов; красным, если запись не удалась. */
  showPlansInfo(text, bad) {
    const e = Html.byId('plansInfo');
    e.textContent = text;
    e.style.color = bad ? '#FF5555' : '';
  }

  static formatTime(t) {
    return t.toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  }

  /** Отчёт об изменениях в составе и на вейверах. */
  showReport(report, auto) {
    const box = Html.byId('syncReport');
    if (report.size || !auto) {
      box.style.display = report.size ? 'block' : 'none';
      box.innerHTML = report.size ? '<b>Изменения на ESPN с прошлого обновления</b><br>' + [...report].join('<br>') : '';
    }
  }

  // --- ручной режим ---
  initManual() {
    Html.byId('script').value = ManualSync.script(this.app.data.teamId);
  }

  async copyScript() {
    const m = Html.byId('syncMsg');
    try { await navigator.clipboard.writeText(ManualSync.script(this.app.data.teamId)); m.textContent = 'Скрипт скопирован.'; }
    catch (e) {
      const t = Html.byId('script');
      t.focus(); t.select();
      m.textContent = 'Не удалось скопировать автоматически. Текст выделен, нажмите Ctrl+C.';
    }
  }

  applyManual() {
    const m = Html.byId('syncMsg'), a = this.app;
    try {
      const d = ManualSync.parse(Html.byId('paste').value);
      const report = a.applySyncData(d, false);
      Html.byId('paste').value = '';
      m.textContent = (report.size ? 'Есть изменения (см. выше). ' : '') +
        `Готово: ${a.data.roster.length} игроков в составе, ${a.data.skaters.length} полевых и ${a.data.goalies.length} вратарей на вейверах.`;
      Html.byId('syncBox').style.display = 'none';
    } catch (e) {
      m.textContent = 'Не удалось разобрать данные: ' + e.message + '. Запустите скрипт заново и вставьте результат целиком.';
    }
  }
}
