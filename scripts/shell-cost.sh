#!/usr/bin/env bash
# 量岛的内存和处理器：每 5 秒记一次，最后给出增长。说明见 docs/ubuntu-migration/01-global-design-tokens.md §9.4。
# 用法：bash scripts/shell-cost.sh [秒数，默认 60] [进程号]
# 不写进程号时，先找正在跑的试验版（shell/），再找日常版（island），都没有才按程序名找。
secs=${1:-60}; pid=${2:-}; hz=$(getconf CLK_TCK); here=$(cd "$(dirname "$0")/.." && pwd)
find_qs() { command -v qs >/dev/null && qs list "$@" -j 2>/dev/null | python3 -c 'import json,sys; print(json.load(sys.stdin)[0]["pid"])' 2>/dev/null; }
[ -n "$pid" ] || pid=$(find_qs -p "$here/shell")
[ -n "$pid" ] || pid=$(find_qs -c island)
[ -n "$pid" ] || pid=$(pgrep -xo "${SHELL_NAME:-quickshell|qs}")
[ -r "/proc/$pid/smaps_rollup" ] && [ -n "$pid" ] || { echo "没有找到岛的程序"; exit 1; }
pss() { awk '/^Pss:/ {printf "%d", $2/1024}' "/proc/$pid/smaps_rollup" 2>/dev/null; }
cpu() { sed 's/.*) //' "/proc/$pid/stat" 2>/dev/null | awk '{print $12+$13}'; }
first=$(pss); max=$first; now=$first; c0=$(cpu); start=$SECONDS
echo "进程 $pid，开始 $first MB"
while (( SECONDS - start < secs )); do
  sleep 5; now=$(pss); [ -n "$now" ] || { echo "程序中途退出了"; exit 1; }
  (( now > max )) && max=$now; c1=$(cpu)
  printf '%4d 秒  内存 %d MB  处理器 %.1f%%\n' $((SECONDS - start)) "$now" "$(awk -v a="$c0" -v b="$c1" -v h="$hz" 'BEGIN{print (b-a)/h/5*100}')"; c0=$c1
done
echo "开始 $first MB，最高 $max MB，现在 $now MB，增长 $((now - first)) MB"
command -v nvidia-smi >/dev/null && nvidia-smi | awk -v p="$pid" '$0 ~ " "p" " {print "显存 " $(NF-1)}'
exit 0
