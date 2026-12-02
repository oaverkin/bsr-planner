"""Хранение планов недель в файле espn_plans.json (рядом с проектом, например в папке OneDrive)."""
import json
import os

from .settings import PLANS_PATH

MAX_BYTES = 2000000


class PlanStore:
    def __init__(self, path=PLANS_PATH):
        self.path = path

    def read(self):
        """(планы, время изменения файла); пустой словарь и 0, если файла нет."""
        try:
            with open(self.path, encoding='utf-8') as f:
                plans = json.load(f)
            return (plans if isinstance(plans, dict) else {}), os.path.getmtime(self.path)
        except (OSError, ValueError):
            return {}, 0

    def write(self, plans):
        if not isinstance(plans, dict):
            raise ValueError('формат')
        tmp = self.path + '.tmp'
        with open(tmp, 'w', encoding='utf-8') as f:
            json.dump(plans, f, ensure_ascii=False, indent=1)
        os.replace(tmp, self.path)
        return os.path.getmtime(self.path)
