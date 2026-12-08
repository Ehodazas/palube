#!/usr/bin/env bash
# Renderių eilė (paeiliui, procesorius vienas). Praleidžia jau baigtus: baigtas darbas palieka .ok žymą.
cd "$(dirname "$0")/../../.tools" || exit 1
B=$(ls -d blender-unz/*/blender.exe | head -1); mkdir -p out/ok
job() { local n="$1"; shift; [ -f "out/ok/$n" ] && return; local t=$SECONDS
  "$B" -b --python-exit-code 1 -P "../scripts/render/$1" -- "${@:2}" > "out/ok/$n.log" 2>&1 && echo "$((SECONDS - t)) s" > "out/ok/$n"; echo "$n: $(cat "out/ok/$n" 2>/dev/null || echo KLAIDA)"; }
job kauke room.py plokste kauke 1800 32
for c in vysnine sviestine grafito; do job "zn_dubuo_$c" room.py zenklas dubuo $c 640 48; done
for c in vysnine grafito; do job "zn_burbulas_$c" room.py zenklas burbulas $c 420 64; done
job zn_gaubtelis room.py zenklas gaubtelis vysnine 160 64
job et_dubuo room.py etalonas dubuo .45 900 32
job pl_be room.py plokste be 1800 48
job pl_su room.py plokste su 1800 48
job et_burbulas room.py etalonas burbulas .30 900 32
job scena_dubuo room.py scena dubuo vysnine .45 2 1500 40
job scena_burbulas room.py scena burbulas vysnine .30 2 1500 40
for m in dubuo burbulas; do for v in priekis trys-ketvirciai detale; do job "p_${m}_$v" product.py $m $v vysnine 960 48; done; done
