// Связь с локальной программой (backend): живая синхронизация с ESPN одной кнопкой.
class LiveApi {
  /** Запущена ли страница через локальный сервер. */
  async isAvailable() {
    try {
      const r = await fetch('/api/ping');
      const j = r.ok ? await r.json() : null;
      return !!(j && j.live);
    } catch (e) { return false; }
  }

  async fetchData() {
    const r = await fetch('/api/data');
    const d = await r.json();
    if (!r.ok || d.error) throw new Error(d.error || ('ответ ' + r.status));
    return d;
  }

  /** Планы из файла espn_plans.json: { plans, mt (время изменения файла) }. */
  async fetchPlans() {
    const r = await fetch('/api/plans');
    return r.json();
  }

  /** Записывает планы в файл. Заголовок X-BSR нужен серверу, чтобы отличить запрос страницы от чужого сайта. */
  async savePlans(body) {
    const r = await fetch('/api/plans', { method: 'POST', headers: { 'X-BSR': '1', 'Content-Type': 'application/json' }, body });
    const j = await r.json();
    if (!r.ok || j.error) throw new Error(j.error || r.status);
    return j;
  }
}
