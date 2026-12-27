#!/bin/sh
# Run from the repository root. Export only the video stream, without the trailer score.
set -eu
mkdir -p assets/videos/vegas
encode() {
  ffmpeg -loglevel error -y -ss "$1" -i "$2" -t "$3" -map 0:v:0 -an -vf "fps=24,$4" \
    -c:v libvpx-vp9 -pix_fmt yuv420p -row-mt 1 -threads 4 -crf 30 -b:v "$5" -g 48 -speed 3 \
    "assets/videos/vegas/$6.webm"
}
encode 0 docs/images/sculpts/skidrift-motion.mp4 4.6 'eq=saturation=1.35:gamma=1.2' 1350k skidrift
encode 4 docs/world-tour/Rustfang_New_Haven_Cinematic_Flyover.mp4 21 \
  'crop=1280:528,scale=864:356,eq=saturation=1.4' 1100k flyover
