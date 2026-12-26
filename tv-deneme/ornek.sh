#!/usr/bin/env bash
# TV denemesinin örnek dosyalarını üretir: bash tv-deneme/ornek.sh
# Hepsi test deseni ve düz sestir; gerçek yayın içermez.
set -euo pipefail
cd "$(dirname "$0")/ornek"
rm -f ./*
ff() { ffmpeg -nostdin -v error -y "$@"; }
sahne() { echo "testsrc=s=$1:r=$2"; }
KUCUK=(-c:v libx264 -preset veryfast -crf 32 -pix_fmt yuv420p)

# Bitmeyen yayının parçası: 3,2 saniye = 80 kare = 150 AAC çerçevesi, dikişsiz döner (kodlayıcı bir çerçeve de baştan ekler).
ff -f lavfi -i "$(sahne 1280x720 25)" -f lavfi -i "sine=440:r=48000" -frames:v 80 -af atrim=end_sample=$((149 * 1024)) \
  "${KUCUK[@]}" -bf 0 -g 40 -keyint_min 40 -sc_threshold 0 -c:a aac -b:a 96k -f mpegts yayin.ts &

# İki sesli, iki altyazılı film. Türkçe ses kalın (300 Hz), İngilizce ses ince (1200 Hz).
srt() { for i in $(seq 0 17); do printf '%d\n00:%02d:%02d,000 --> 00:%02d:%02d,000\n%s %d\n\n' $((i+1)) $((i*5/60)) $((i*5%60)) $(((i*5+4)/60)) $(((i*5+4)%60)) "$1" $((i+1)); done; }
gecici=$(mktemp -d); srt "Türkçe altyazı ğüşıöç" > "$gecici/tr.srt"; srt "English subtitle" > "$gecici/en.srt"
ff -f lavfi -i "$(sahne 1280x720 25)" -f lavfi -i "sine=300:r=48000" -f lavfi -i "sine=1200:r=48000" -i "$gecici/tr.srt" -i "$gecici/en.srt" -t 90 \
  -map 0 -map 1 -map 2 -map 3 -map 4 "${KUCUK[@]}" -crf 40 -g 50 -c:a aac -b:a 64k -c:s srt \
  -metadata:s:a:0 language=tur -metadata:s:a:1 language=eng -metadata:s:s:0 language=tur -metadata:s:s:1 language=eng film.mkv &

ornek() { # ad, boyut, kare, görüntü seçenekleri, ses seçenekleri
  ff -f lavfi -i "$(sahne "$2" "$3")" -f lavfi -i "sine=440:r=48000" -t 12 $4 $5 "$1"
}
X4="-c:v libx264 -preset veryfast -crf 42 -pix_fmt yuv420p"
X5="-c:v libx265 -preset ultrafast -crf 42 -x265-params log-level=error -tag:v hvc1"
HD="-c:v libx264 -preset veryfast -crf 36 -pix_fmt yuv420p"
ornek h264-4k25.mp4 3840x2160 25 "$X4" "-c:a aac" &
ornek h264-4k50.mp4 3840x2160 50 "$X4" "-c:a aac" &
ornek hevc-4k50.mkv 3840x2160 50 "$X5 -pix_fmt yuv420p10le" "-c:a aac" &
ornek ses-mp2.ts 1280x720 25 "$HD" "-c:a mp2 -b:a 192k" &
ornek ses-ac3.mkv 1280x720 25 "$HD" "-c:a ac3" &
ornek ses-dts.mkv 1280x720 25 "$HD" "-c:a dca -strict -2 -b:a 768k" &
ff -f lavfi -i "testsrc2=s=300x450" -frames:v 1 -q:v 6 afis.jpg &
wait
rm -r "$gecici"
ls -l
