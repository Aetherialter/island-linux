#!/usr/bin/env bash
# 挂 goal 之前，检查这台 Ubuntu 上该装、该配的东西齐不齐（清单见 docs/ubuntu-migration/02-goals.md §4）。
# 用法：bash scripts/check-ready.sh [看到第几个 goal，默认 11]
# 只读，不改任何东西，也不会显示密钥。必需的缺了，退出码是 1。
upto=${1:-11}; first_missing=99; shown=-1

# row <goal> <必|可> <名字> <0=有> <没有时怎么办>
row() {
  (( $1 > upto )) && return
  (( $1 != shown )) && { printf '\nGoal %s 开始要用\n' "$1"; shown=$1; }
  if (( $4 == 0 )); then printf '  有    %s\n' "$3"
  elif [ "$2" = 必 ]; then printf '  缺    %s  → %s\n' "$3" "$5"; (( $1 < first_missing )) && first_missing=$1
  else printf '  可缺  %s  → %s\n' "$3" "$5"; fi
}
has()  { command -v "$1" >/dev/null 2>&1; echo $?; }
pkg()  { dpkg -s "$1" 2>/dev/null | grep -q '^Status: install ok installed'; echo $?; }
line() { grep -qsE "$2" "$1"; echo $?; }
ok()   { "$@" >/dev/null 2>&1; echo $?; }
json() { python3 -c 'import json,sys; d=json.load(open(sys.argv[1])); v=[d[k] for k in sys.argv[2:]]; sys.exit(not all(v)) if len(v)>1 else print(v[0])' "$@" 2>/dev/null; }
num()  { grep -oE '[0-9]+(\.[0-9]+)+' | head -1; }
atleast() { [ -n "$1" ] && [ "$(printf '%s\n%s\n' "$2" "$1" | sort -V | head -1)" = "$2" ]; echo $?; }
apt() { echo "sudo apt install $*"; }
cfg=${XDG_CONFIG_HOME:-$HOME/.config}

niri=$(niri --version 2>/dev/null | num); qs=$(qs --version 2>/dev/null | num)
qt=$(dpkg-query -W -f='${Version}' libqt6core6t64 2>/dev/null | num); node=$(node --version 2>/dev/null | num)
row 0 必 "Niri 26.04 以上（现在 ${niri:-没有}）" "$(atleast "$niri" 26.04)" "见 02-goals.md §4.1"
row 0 必 "Quickshell 0.3.2 以上（现在 ${qs:-没有}）" "$(atleast "$qs" 0.3.2)" "见 02-goals.md §4.1"
row 0 必 "Qt 6.9 以上（现在 ${qt:-没有}）" "$(atleast "$qt" 6.9)" "装 Quickshell 时会一起装上"
row 0 必 "正在用 Niri 登录" "$([ -S "${NIRI_SOCKET:-/none}" ]; echo $?)" "注销，登录时选 Niri"
for p in qml6-module-qtquick-shapes qml6-module-qtquick-effects qt6-svg-plugins qt6-shader-baker; do row 0 必 "$p" "$(pkg $p)" "$(apt $p)"; done
row 0 必 "截图 grim" "$(has grim)" "$(apt grim)"
row 0 必 "模拟按键 wtype" "$(has wtype)" "$(apt wtype)"
row 0 必 "模拟鼠标 wlrctl" "$(has wlrctl)" "$(apt wlrctl)"
row 0 必 "剪贴板 wl-copy" "$(has wl-copy)" "$(apt wl-clipboard)"
row 0 必 "jq" "$(has jq)" "$(apt jq)"
row 0 必 "python3" "$(has python3)" "$(apt python3)"
row 0 必 "Node 22 以上（现在 ${node:-没有}）" "$(atleast "$node" 22.0)" "$(apt nodejs)"
row 0 必 "Google Chrome，用来和原型对照" "$([ -x /usr/bin/google-chrome ]; echo $?)" "去 Chrome 官网下载 .deb"
row 0 必 "字体 Inter" "$(fc-list : family 2>/dev/null | grep -qE '(^|,)Inter( |,|$)'; echo $?)" "$(apt fonts-inter)"
row 0 必 "字体 Noto Sans CJK SC" "$(fc-list : family 2>/dev/null | grep -q 'Noto Sans CJK SC'; echo $?)" "$(apt fonts-noto-cjk)"
row 0 必 "git 的名字和邮箱" "$([ -n "$(git config user.name 2>/dev/null)" ] && [ -n "$(git config user.email 2>/dev/null)" ]; echo $?)" "git config --global user.name / user.email"
row 0 必 "Niri 配置里有 include \"island.kdl\"" "$([ -f "$cfg/niri/island.kdl" ] && grep -qsE '^[[:space:]]*include[^/]*"([^"]*/)?island\.kdl"' "$cfg/niri/config.kdl"; echo $?)" "见 02-goals.md §4.2"
row 0 必 "没有别的状态栏（waybar）" "$(! pgrep -x waybar >/dev/null; echo $?)" "从 Niri 配置里去掉 waybar 那一行，再结束它"
row 0 可 "没有在自动锁屏（swayidle、hypridle）" "$(! pgrep -x 'swayidle|hypridle' >/dev/null; echo $?)" "跑 goal 的时候先结束它，锁屏后截图是黑的"
ac=0; for d in /sys/class/power_supply/*; do [ "$(cat "$d/type" 2>/dev/null)" = Mains ] && ac=$([ "$(cat "$d/online")" = 1 ]; echo $?); done
row 0 可 "插着电" "$ac" "插上电源，流畅的数字才准"

row 1 必 "kitty" "$(has kitty)" "$(apt kitty)"
row 2 必 "测试用播放器 mpv" "$(has mpv)" "$(apt mpv)"
row 2 必 "mpv-mpris" "$(pkg mpv-mpris)" "$(apt mpv-mpris)"
row 2 必 "playerctl" "$(has playerctl)" "$(apt playerctl)"
row 2 必 "ffmpeg" "$(has ffmpeg)" "$(apt ffmpeg)"
row 3 必 "curl" "$(has curl)" "$(apt curl)"
p=$cfg/island/proxy.json
row 3 可 "代理的设置 ~/.config/island/proxy.json" "$(ok json "$p" core binary api group)" "见 02-goals.md §4.2；没有就只用假数据"
if [ -f "$p" ]; then
  row 3 必 "proxy.json 只有你能读" "$([ "$(stat -c %a "$p")" = 600 ]; echo $?)" "chmod 600 ~/.config/island/proxy.json"
  row 3 可 "proxy.json 里写的内核程序能运行" "$([ -x "$(json "$p" binary)" ]; echo $?)" "改成内核程序的完整路径"
fi
row 4 必 "tmux" "$(has tmux)" "$(apt tmux)"
row 4 必 "kitty 配置里有 include island.conf" "$([ -f "$cfg/kitty/island.conf" ]; [ $? = 0 ] && line "$cfg/kitty/kitty.conf" '^[[:space:]]*include[[:space:]]+(.*/)?island\.conf' || echo 1)" "见 02-goals.md §4.2"
row 5 必 "音量 wpctl" "$(has wpctl)" "$(apt wireplumber)"
row 5 必 "网络 nmcli" "$(has nmcli)" "$(apt network-manager)"
row 5 必 "亮度 brightnessctl" "$(has brightnessctl)" "$(apt brightnessctl)"
row 5 必 "夜灯 wlsunset" "$(has wlsunset)" "$(apt wlsunset)"
row 5 必 "电源档位 powerprofilesctl" "$(has powerprofilesctl)" "$(apt power-profiles-daemon)"
row 5 必 "锁屏 swaylock" "$(has swaylock)" "$(apt swaylock)"
row 5 可 "蓝牙 bluetoothctl" "$(has bluetoothctl)" "$(apt bluez)"
row 5 可 "输入法 Fcitx 5 正在运行" "$(ok fcitx5-remote --check)" "$(apt fcitx5 fcitx5-chinese-addons)，设成开机启动"
row 5 可 "外接显示器亮度 ddcutil，在 i2c 组里" "$(command -v ddcutil >/dev/null && id -nG | grep -qw i2c; echo $?)" "$(apt ddcutil)；sudo usermod -aG i2c 你的用户名，再注销"
row 7 必 "下载 aria2c" "$(has aria2c)" "$(apt aria2)"
row 7 必 "复制 rsync" "$(has rsync)" "$(apt rsync)"
row 7 必 "录屏 wf-recorder" "$(has wf-recorder)" "$(apt wf-recorder)"
row 7 可 "能暂停的录屏 gpu-screen-recorder" "$(has gpu-screen-recorder)" "软件源里没有，去它的官网装；没有就不能暂停录屏"
row 7 可 "弹出 U 盘 udisksctl" "$(has udisksctl)" "$(apt udisks2)"
row 8 必 "notify-send" "$(has notify-send)" "$(apt libnotify-bin)"
who=$(busctl --user status org.freedesktop.Notifications 2>/dev/null | sed -n 's/^Comm=//p')
row 8 必 "通知没有被别的程序占着${who:+（现在是 $who）}" "$([ -z "$who" ] || [[ $who == quickshell* || $who == qs ]]; echo $?)" "停用它，并去掉开机启动"
row 9 可 "邮箱 ~/.config/island/mail.json 和密码" "$(json "$cfg/island/mail.json" host user && secret-tool lookup service island-mail >/dev/null 2>&1; echo $?)" "见 02-goals.md §4.2；没有就只显示系统通知"
row 10 必 "找文件 fdfind" "$(has fdfind)" "$(apt fd-find)"
row 10 必 "PDF 预览 pdftoppm" "$(has pdftoppm)" "$(apt poppler-utils)"

echo
if (( first_missing > upto )); then echo "可以开始：Goal 0 到 Goal $upto 必需的都有了"; exit 0
elif (( first_missing == 0 )); then echo "还不能开始：先把 Goal 0 写着「缺」的补上"
else echo "可以开始，但只能做到 Goal $((first_missing - 1))：Goal $first_missing 还缺东西"; fi
exit 1
