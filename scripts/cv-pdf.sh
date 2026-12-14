#!/bin/sh
# Regenera el CV descargable a partir de index2.html + data/data.json.
# Ejecutar después de cambiar data.json y subir el PDF junto con el cambio.
cd "$(dirname "$0")/.." || exit 1
google-chrome --headless=new --allow-file-access-from-files --no-pdf-header-footer \
  --virtual-time-budget=10000 --print-to-pdf="$PWD/Carlos_Urzola_CV_2026.pdf" "file://$PWD/index2.html"
