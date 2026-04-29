#!/bin/bash
# Template — copiare in ~/rebuild.sh su cPanel
set -e
export NVM_DIR="$HOME/.nvm"
source "$NVM_DIR/nvm.sh"
nvm use 22
cd ~/astro-frontend
npm run build
rsync -a --delete dist/client/ ~/public_html/
echo "[$(date)] Rebuild completato" >> ~/rebuild.log
