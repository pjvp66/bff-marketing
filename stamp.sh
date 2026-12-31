#!/bin/sh
# Run before each commit. Stamps the script and style links in index.html (folder in $1) so browsers load new versions right away.
cd "${1:-.}" || exit 1
for f in affiliate.css sales.css affiliate.js; do
  v=$(sha256sum "$f" | cut -c1-8)
  sed -i "s#\"$f[^\"]*\"#\"$f?v=$v\"#" index.html
done
