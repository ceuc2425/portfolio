#!/bin/sh
# Regenera los CV descargables (ES y EN) a partir de index2.html, data/data.json y data/en.json.
# Ejecutar después de cambiar los datos y subir los PDF junto con el cambio.
cd "$(dirname "$0")/.." || exit 1
tmp=$(mktemp -d)
for lang in es en; do
  [ "$lang" = en ] && out=Carlos_Urzola_CV_2026_EN.pdf || out=Carlos_Urzola_CV_2026.pdf
  google-chrome --headless=new --user-data-dir="$tmp/$lang" --allow-file-access-from-files --no-pdf-header-footer \
    --virtual-time-budget=10000 --print-to-pdf="$PWD/$out" "file://$PWD/index2.html?lang=$lang"
done
rm -rf "$tmp"
