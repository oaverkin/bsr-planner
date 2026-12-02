"""Определение лиги и команды: по ссылке на страницу команды и по владельцу (SWID)."""
import re
from urllib.parse import parse_qs, urlparse


def parse_team_link(text):
    """Из ссылки на страницу команды на fantasy.espn.com берёт leagueId и teamId (что есть).
    Пустая строка или не ссылка дают пустой словарь."""
    out = {}
    try:
        q = parse_qs(urlparse((text or '').strip().strip('"')).query)
    except ValueError:
        return out
    for key, name in (('leagueId', 'league_id'), ('teamId', 'team_id')):
        v = (q.get(key) or [''])[0]
        if v.isdigit():
            out[name] = int(v)
    return out


def _norm(swid):
    return re.sub(r'[{}\s]', '', str(swid or '')).lower()


def find_team_id(teams, swid):
    """Номер команды, владельцем которой записан этот SWID; None, если не нашлась."""
    mine = _norm(swid)
    if not mine:
        return None
    for t in teams or []:
        owners = list(t.get('owners') or [])
        if t.get('primaryOwner'):
            owners.append(t['primaryOwner'])
        if any(_norm(o if isinstance(o, str) else (o or {}).get('id')) == mine for o in owners):
            return t.get('id')
    return None
