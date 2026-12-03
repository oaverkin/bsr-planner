"""Соперники по матчам и их составы: для сравнения числа играющих по дням."""
from .settings import GOALIE_POSITION_ID, SINGLE_PERIOD_SPLIT

# статус травмы ESPN -> короткая метка; OUT, IR и SUSP на странице считаются неиграющими, DTD играющим
INJURY = {'OUT': 'OUT', 'INJURY_RESERVE': 'IR', 'DAY_TO_DAY': 'DTD', 'SUSPENSION': 'SUSP'}


class Opponents:
    MATCHUPS_AHEAD = 3     # текущий матч и два следующих, как вкладки недель на странице

    def __init__(self, settings, client):
        self.s = settings
        self.client = client

    def build(self, current, history_lineups):
        """{'m': {матч: id соперника}, 't': {id: {'n': название, 'r': состав}}, 'p': {дата: {id: расстановка}}}.
        history_lineups(ids) возвращает расстановки за прошедшие дни недели для этих команд."""
        if not current:
            return {}
        wanted = range(current, current + self.MATCHUPS_AHEAD)
        opp = {}
        for m in self.client.matchups().get('schedule', []):
            mp = m.get('matchupPeriodId')
            if mp not in wanted:
                continue
            ids = [(m.get(k) or {}).get('teamId') for k in ('home', 'away')]
            if self.s.team_id in ids:
                other = next((i for i in ids if i != self.s.team_id), None)
                if other:
                    opp[str(mp)] = other
        teams = {}
        need = set(opp.values())
        for t in self.client.league_rosters().get('teams', []):
            if t.get('id') in need:
                name = t.get('name') or ('%s %s' % (t.get('location', ''), t.get('nickname', ''))).strip()
                teams[str(t['id'])] = {'n': name.strip(), 'r': [self.roster_row(e) for e in (t.get('roster') or {}).get('entries', [])]}
        ids = [self.s.team_id] + ([opp[str(current)]] if str(current) in opp else [])
        return {'m': opp, 't': teams, 'p': history_lineups(ids)}

    @staticmethod
    def roster_row(entry):
        """[имя, позиция, команда НХЛ, слот, травма] — по текущей расстановке."""
        p = entry['playerPoolEntry']['player']
        return [p['fullName'], p['defaultPositionId'], p.get('proTeamId'), entry.get('lineupSlotId'),
                INJURY.get(p.get('injuryStatus'), '')]

    @staticmethod
    def lineup_row(entry):
        """[имя, позиция, команда НХЛ, слот, сыграл 1/0] — расстановка за прошедший день из боксскора.
        Вратарь считается сыгравшим, только если начинал матч (GS)."""
        p = entry['playerPoolEntry']['player']
        z = next((q['stats'] for q in (p.get('stats') or [])
                  if q.get('statSplitTypeId') == SINGLE_PERIOD_SPLIT and q.get('stats')), None)
        played = bool(z) and (p.get('defaultPositionId') != GOALIE_POSITION_ID or bool(z.get('0')))
        return [p['fullName'], p.get('defaultPositionId'), p.get('proTeamId'), entry.get('lineupSlotId'), 1 if played else 0]
