#!/usr/bin/env bash
# Encode raw demo recordings in media/ into Blob-ready H.264 MP4s + JPEG posters.
#
# Output lands in media/blob/ named <catalog-id>-v<N>.mp4 / <catalog-id>-poster-v<N>.jpg.
# Filenames are versioned because uploads use addRandomSuffix:false with a 1-year
# cache: bump VERSION (or a per-clip override) whenever a clip is re-cut, never
# overwrite a published name.
#
# Usage: bash scripts/encode-media.sh                      # encode everything
#        bash scripts/encode-media.sh carving-simulation   # only these catalog ids
#        VERSION=2 bash scripts/encode-media.sh <id>       # re-cut one clip as -v2
set -euo pipefail

cd "$(dirname "$0")/.."
SRC=media
OUT=media/blob
VERSION="${VERSION:-1}"
mkdir -p "$OUT"

# Optional positional args restrict the run to those catalog ids (stills are skipped).
ONLY=" $* "
selected() { [[ "$ONLY" == "  " || "$ONLY" == *" $1 "* ]]; }

# raw filename | catalog project id | keep audio (1/0) | optional ffmpeg crop (w:h:x:y, source px)
CLIPS=(
  # Cropped to the browser viewport (drops tab strip + address bar), exactly 16:9.
  "carving-sim demo.mov|carving-simulation|0|3008:1692:54:220"
  "iff 2026 demo.mov|ivy-film-festival-2026|0"
  "open-dungeon demo.mov|open-dungeon|0"
  "photo-wall demo.mov|photo-wall|0"
  "sandwave demo.mov|sandwave-sim|1"
  "transcribe-plus demo.mov|transcribe-plus|0"
)

# raw filename | output name (screenshots are already small; just copied + stripped)
STILLS=(
  "attention-max-1.png|attention-max-1"
  "attention-max-2.png|attention-max-2"
)

for entry in "${CLIPS[@]}"; do
  IFS='|' read -r raw id audio crop <<<"$entry"
  selected "$id" || continue
  in="$SRC/$raw"
  out="$OUT/$id-v$VERSION.mp4"
  poster="$OUT/$id-poster-v$VERSION.jpg"

  if [[ "$audio" == 1 ]]; then
    audio_args=(-map 0:v:0 -map 0:a:0 -c:a aac -b:a 96k -ac 2)
  else
    audio_args=(-map 0:v:0 -an)
  fi

  echo "→ $raw  ⇒  $out"
  ffmpeg -hide_banner -loglevel error -y -i "$in" \
    -vf "${crop:+crop=$crop,}scale='min(1280,iw)':-2:flags=lanczos,fps=30" \
    -c:v libx264 -crf 28 -preset slow -profile:v high -pix_fmt yuv420p \
    "${audio_args[@]}" \
    -map_metadata -1 -movflags +faststart \
    "$out"

  # Poster from ~1s in (skips any black first frame of a screen recording).
  ffmpeg -hide_banner -loglevel error -y -ss 1 -i "$out" -frames:v 1 -q:v 4 "$poster"
done

for entry in "${STILLS[@]}"; do
  IFS='|' read -r raw name <<<"$entry"
  [[ "$ONLY" == "  " ]] || continue
  out="$OUT/$name-v$VERSION.png"
  echo "→ $raw  ⇒  $out"
  # Re-encode through ffmpeg to drop metadata (EXIF/ICC from screenshot tools).
  ffmpeg -hide_banner -loglevel error -y -i "$SRC/$raw" -map_metadata -1 "$out"
done

echo
echo "Output:"
ls -lh "$OUT"
du -ch "$OUT"/* | tail -1
