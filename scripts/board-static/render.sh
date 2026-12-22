set -e
export XDG_CACHE_HOME=/tmp/static-freedom-cache
python make.py
soffice -env:UserInstallation=file:///tmp/freedomSD02 --headless --convert-to 'pdf:impress_pdf_Export:{"ExportHiddenSlides":{"type":"boolean","value":"true"}}' --outdir build build/SD.pptx > build/log 2>&1
python proof.py
