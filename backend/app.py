"""Запуск приложения: ключи, сервер, открытие браузера."""
import sys
import threading
import webbrowser

from .config_store import ConfigStore
from .data_builder import PlannerDataBuilder
from .espn_client import EspnClient
from .http_server import make_server
from .plan_store import PlanStore


def main():
    settings = ConfigStore().load()
    builder = PlannerDataBuilder(settings, EspnClient(settings))
    try:
        plans = PlanStore()
        server = make_server(builder, settings.port, plans=plans)
    except OSError:
        sys.exit('Порт %s занят. Закройте другой запуск программы или смените port в espn_config.json.' % settings.port)
    url = 'http://127.0.0.1:%s/' % settings.port
    print('Планировщик запущен:', url)
    print('Планы сохраняются в:', plans.path)
    print('Остановить: Ctrl+C')
    threading.Timer(0.7, lambda: webbrowser.open(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('\nОстановлено.')
