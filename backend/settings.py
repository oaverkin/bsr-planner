"""Настройки и константы проекта."""
import os
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

try:
    from zoneinfo import ZoneInfo
    ET = ZoneInfo('America/New_York')
except Exception:  # нет базы часовых поясов (например, Windows без tzdata)
    ET = timezone(timedelta(hours=-5))

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FRONTEND_DIR = os.path.join(PROJECT_ROOT, 'frontend')
CONFIG_PATH = os.path.join(PROJECT_ROOT, 'espn_config.json')
PLANS_PATH = os.path.join(PROJECT_ROOT, 'espn_plans.json')   # планы по неделям; лежат рядом с проектом (например, в OneDrive)

ESPN_API = 'https://lm-api-reads.fantasy.espn.com/apis/v3/games/fhl/seasons/{season}'
GOALIE_POSITION_ID = 5
IR_SLOT_ID = 8
FORECAST_DAYS = 60            # сколько дней расписания отдаём странице
WAIVER_STATUS = 'WAIVERS'
BOARD_URL = 'https://site.api.espn.com/apis/site/v2/sports/hockey/nhl/scoreboard?dates=%s'   # публичное табло, без ключей
SINGLE_PERIOD_SPLIT = 5       # statSplitTypeId статистики за один игровой день


def current_season(today=None):
    """Сезон ESPN назван по году окончания: с сентября 2026 по август 2027 это 2027."""
    today = today or datetime.now(tz=ET).date()
    return today.year + 1 if today.month >= 9 else today.year


@dataclass
class Settings:
    """Параметры лиги и сервера. Ключи доступа (espn_s2, SWID) лежат отдельно, в ConfigStore."""
    league_id: int = 1069086703
    team_id: int = 8
    season: int = 2027
    port: int = 8765
    espn_s2: str = ''
    swid: str = ''
