"""Adds today's total to downloads.csv and redraws README.md on the stats branch."""
import csv
import datetime
import json
import os
import sys

NAME = 'muse-furball-room.html'
today = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=8)).date().isoformat()

# gh --paginate may print several JSON lists one after another
text, releases, pos, dec = open(sys.argv[1]).read().strip(), [], 0, json.JSONDecoder()
while pos < len(text):
    part, pos = dec.raw_decode(text, pos)
    releases += part
    while pos < len(text) and text[pos].isspace():
        pos += 1
total = sum(a['download_count'] for r in releases for a in r['assets'] if a['name'] == NAME)

days = {}
if os.path.exists('downloads.csv'):
    with open('downloads.csv', newline='') as f:
        days = {r['date']: int(r['total']) for r in csv.DictReader(f)}
days[today] = max(total, max(days.values(), default=0))  # a deleted release must not lower the total
dates = sorted(days)
with open('downloads.csv', 'w', newline='') as f:
    w = csv.writer(f)
    w.writerow(['date', 'total'])
    w.writerows([d, days[d]] for d in dates)

new = {d: days[d] - (days[dates[i - 1]] if i else 0) for i, d in enumerate(dates)}
def since(n):
    first = (datetime.date.fromisoformat(today) - datetime.timedelta(days=n - 1)).isoformat()
    return sum(v for d, v in new.items() if d >= first)

peak = max([new[d] for d in dates[-30:]] + [1])
rows = '\n'.join(f"| {d} | {new[d]} | {days[d]} | {'█' * round(20 * new[d] / peak)} |" for d in reversed(dates[-30:]))
with open('README.md', 'w') as f:
    f.write(f"""# 房間下載次數 · Room downloads

| 累計 Total | 最近 7 天 Last 7 days | 最近 30 天 Last 30 days |
|:---:|:---:|:---:|
| **{days[today]}** | **{since(7)}** | **{since(30)}** |

更新日期 Updated: {today}（每天早上自動更新，台北時間 every morning, Taipei time）

| 日期 Date | 新增 New | 累計 Total | |
|---|---:|---:|---|
{rows}

一次下載不等於一個人：同一個人可能下載多次，機器人也會算進去。GitHub 只提供次數，不會說是誰。

One download is not one person: people can download more than once, and bots count too. GitHub gives numbers only, never who it was.
""")
print(f'total {total}')
