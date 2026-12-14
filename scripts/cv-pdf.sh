#!/bin/sh
# Regenera los CV descargables (ES y EN) a partir de index2.html, data/data.json y data/en.json.
# Ejecutar después de cambiar los datos y subir los PDF junto con el cambio.
cd "$(dirname "$0")/.." || exit 1
tmp=$(mktemp -d)
render() { # página, idioma, archivo de salida
  google-chrome --headless=new --user-data-dir="$tmp/$3" --allow-file-access-from-files --no-pdf-header-footer \
    --virtual-time-budget=10000 --print-to-pdf="$PWD/$3" "file://$PWD/$1?lang=$2$4"
}
render index2.html es Carlos_Urzola_CV_2026.pdf
render index2.html en Carlos_Urzola_CV_2026_EN.pdf
render cv.html es Carlos_Urzola_CV_2026_diseno.pdf
render cv.html en Carlos_Urzola_CV_2026_design_EN.pdf
render cv.html es Carlos_Urzola_CV_2026_sin_foto.pdf "&foto=0"
render cv.html en Carlos_Urzola_CV_2026_no_photo_EN.pdf "&foto=0"
rm -rf "$tmp"
