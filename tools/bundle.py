#!/usr/bin/env python3
"""Собирает frontend/ в один самодостаточный HTML-файл (CSS и JS внутри).

Нужен для публикации страницы как артефакта или для запуска без сервера:
    python3 tools/bundle.py            ->  dist/planner.html
    python3 tools/bundle.py out.html   ->  out.html
Список стилей и скриптов и их порядок берутся из frontend/index.html.
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FRONTEND = os.path.join(ROOT, 'frontend')


def read(rel):
    with open(os.path.join(FRONTEND, rel), encoding='utf-8') as f:
        return f.read()


def bundle():
    html = read('index.html')

    def css(m):
        return '<style>\n' + read(m.group(1)).rstrip() + '\n</style>'

    def js(m):
        return (
            '<script>\n'
            + read(m.group(1)).rstrip().replace('</script>', '<\\/script>')
            + '\n</script>'
        )

    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', css, html)
    html = re.sub(r'<script src="([^"]+)"></script>', js, html)
    return html


def main():
    out = (
        sys.argv[1]
        if len(sys.argv) > 1
        else os.path.join(ROOT, 'dist', 'planner.html')
    )
    os.makedirs(
        os.path.dirname(os.path.abspath(out)), exist_ok=True
    )
    with open(out, 'w', encoding='utf-8') as f:
        f.write(bundle())
    print('Готово:', out)


if __name__ == '__main__':
    main()
