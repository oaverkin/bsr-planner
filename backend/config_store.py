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
        raw = {}
        if os.path.exists(self.path):
            with open(self.path, encoding='utf-8') as f:
                raw = json.load(f)
            raw['swid'] = raw.pop('SWID', raw.get('swid', ''))
            for k, v in raw.items():
                if hasattr(s, k):
                    setattr(s, k, v)
        need_keys = not s.espn_s2 or not s.swid
        need_team = 'team_id' not in raw
        if (need_keys or need_team) and interactive:
            if need_keys:
                self._ask_keys(s)
            if need_team:
                self._ask_team(s)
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
    def _ask_team(s):
        print('Номер вашей команды в лиге: число после teamId= в адресе страницы вашей команды на fantasy.espn.com.')
        raw = input('teamId [%s]: ' % s.team_id).strip()
        if raw:
            try:
                s.team_id = int(raw)
            except ValueError:
                sys.exit('teamId должен быть числом.')

    @staticmethod
    def _ask_keys(s):
        print('Нужны два ключа ESPN из вашего браузера (cookies сайта fantasy.espn.com): espn_s2 и SWID.')
        print('Ввод скрыт, вставьте значение и нажмите Enter. Ключи сохранятся только в espn_config.json.')
        s.espn_s2 = getpass.getpass('espn_s2: ').strip().strip('"')
        s.swid = getpass.getpass('SWID: ').strip().strip('"')
        if not s.espn_s2 or not s.swid:
            sys.exit('Ключи не введены.')
