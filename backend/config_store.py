"""Хранение ключей ESPN в файле рядом с проектом."""
import getpass
import json
import os
import sys
from dataclasses import asdict

from .settings import CONFIG_PATH, Settings


class ConfigStore:
    def __init__(self, path=CONFIG_PATH):
        self.path = path

    def load(self, interactive=True):
        """Читает настройки; если ключей нет, спрашивает их в консоли и сохраняет."""
        s = Settings()
        if os.path.exists(self.path):
            with open(self.path, encoding='utf-8') as f:
                raw = json.load(f)
            raw['swid'] = raw.pop('SWID', raw.get('swid', ''))
            for k, v in raw.items():
                if hasattr(s, k):
                    setattr(s, k, v)
        if (not s.espn_s2 or not s.swid) and interactive:
            self._ask_keys(s)
            self.save(s)
        return s

    def save(self, s):
        data = asdict(s)
        data['SWID'] = data.pop('swid')
        with open(self.path, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        try:
            os.chmod(self.path, 0o600)
        except OSError:
            pass
        print('Ключи сохранены в', self.path)

    @staticmethod
    def _ask_keys(s):
        print('Нужны два ключа ESPN из вашего браузера (cookies сайта fantasy.espn.com): espn_s2 и SWID.')
        print('Ввод скрыт, вставьте значение и нажмите Enter. Ключи сохранятся только в espn_config.json.')
        s.espn_s2 = getpass.getpass('espn_s2: ').strip().strip('"')
        s.swid = getpass.getpass('SWID: ').strip().strip('"')
        if not s.espn_s2 or not s.swid:
            sys.exit('Ключи не введены.')
