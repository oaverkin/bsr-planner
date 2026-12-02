"""Мелкие общие функции."""
from datetime import datetime

from .settings import ET


def et_date(ms):
    """Дата по времени США (ET) из миллисекунд."""
    return datetime.fromtimestamp(ms / 1000, tz=ET).date()
