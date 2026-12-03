#!/bin/bash
# uso: pub.sh NN "Título" "tema do catálogo"
set -e
N=$1;cd /home/claude/jogos-ambientais && git pull -q --ff-only && mkdir -p ciencias-6ano/semana-$N && cp /home/claude/s6/s$N/jogo/index.html ciencias-6ano/semana-$N/index.html && python3 /home/claude/s6/libera.py $((10#$N)) && python3 - "$N" "$2" "$3" <<'P'
import json,sys
n,t,th=sys.argv[1:4];p='games.json';g=json.load(open(p));L=g if isinstance(g,list) else g['games']
assert not any(f'ciencias-6ano/semana-{n}/' in x['file'] for x in L)
L.append({"date":"2026-12-03","file":f"https://ernandes-sobreira.github.io/jogos-ambientais/ciencias-6ano/semana-{n}/","name":f"6º ano · Semana {n} · {t}","theme":th,"genre":"Trilha semanal","disciplines":["ciencias","biologia"],"biomes":[]})
json.dump(g,open(p,'w'),ensure_ascii=False,indent=2);print('catalogo',len(L))
P
test "$(grep -c '—' ciencias-6ano/semana-$N/index.html)" = "0"
git add -A && git -c user.name=Claude -c user.email=noreply@anthropic.com commit -q -m "Trilha 6o ano, Semana $N: $2

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01LYxHfxNmnEFpUm33wjW36E" && git -c push.negotiate=true push -q origin HEAD:main && git log --oneline -1
