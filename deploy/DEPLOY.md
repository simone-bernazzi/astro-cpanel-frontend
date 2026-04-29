# Deploy su cPanel (LiteSpeed + CloudLinux)

## Requisiti server
- Node.js **22** LTS via Node.js Selector cPanel (Astro v6 richiede Node 22)
- MySQL 8.x database creato via cPanel Database Wizard
- Accesso SSH abilitato

## 1. Database MySQL su cPanel
1. cPanel → MySQL Databases → crea database e utente
2. Assegna tutti i permessi all'utente sul database

## 2. Strapi Backend
```bash
# Via SSH
cd ~
git clone https://github.com/simone-bernazzi/strapi-cpanel-backend.git
cd strapi-backend
cp .env.example .env
nano .env   # compila tutte le variabili
npm install --production
NODE_ENV=production npm run build
```

### Node.js Selector cPanel (Strapi)
1. cPanel → Node.js Selector → Create Application
2. Node.js version: **22**
3. Application mode: Production
4. Application root: `strapi-backend`
5. Application startup file: `node_modules/.bin/strapi`
6. Click "Create" → "Run NPM Install" → Start

## 3. Astro Frontend
```bash
cd ~
git clone https://github.com/simone-bernazzi/astro-cpanel-frontend.git
cd astro-frontend
cp .env.example .env
nano .env   # imposta PUBLIC_STRAPI_URL, STRAPI_API_TOKEN, ENABLE_ECOMMERCE
npm install
npm run build
rsync -a --delete dist/client/ ~/public_html/
```

## 4. File cPanel (non nei repo)
```bash
# rebuild script
cp ~/astro-frontend/deploy/rebuild.sh ~/rebuild.sh
chmod +x ~/rebuild.sh

# .htaccess
cp ~/astro-frontend/deploy/.htaccess ~/public_html/.htaccess

# webhook PHP
mkdir -p ~/public_html/webhook
cp ~/astro-frontend/deploy/rebuild.php ~/public_html/webhook/rebuild.php
```

## 5. Variabile REBUILD_SECRET su cPanel
cPanel → Node.js Selector → app Strapi → Environment Variables → REBUILD_SECRET=valore_casuale

## 6. Webhook in Strapi
1. Strapi Admin → Settings → Webhooks → Add Webhook
2. URL: `https://tuosito.it/webhook/rebuild.php`
3. Headers: `X-Rebuild-Secret: [stesso valore di REBUILD_SECRET]`
4. Events: Entry → Publish per tutti i content type

## 7. E-commerce (opzionale)
Quando vuoi abilitare l'e-commerce:
1. Imposta `ENABLE_ECOMMERCE=true` in `.env`
2. Esegui rebuild: `cd ~/astro-frontend && npm run build && rsync -a --delete dist/client/ ~/public_html/`
3. Avvia processo Astro SSR (porta 4321) via Node.js Selector:
   - Root: `astro-frontend`
   - Startup file: `dist/server/entry.mjs`
4. Decommentare le righe SSR proxy in `public_html/.htaccess`

## 8. Aggiornamento contenuti
Editor pubblica da Strapi Admin → webhook automatico → rebuild (~60-90s).

## 9. Aggiunta nuova lingua
1. Strapi Admin → Settings → Internationalization → Add locale (es. fr)
2. `astro.config.mjs` → aggiungi `'fr'` in `locales`
3. `src/i18n/config.ts` → aggiungi traduzioni UI per `fr`
4. `git push` + `npm run build` su cPanel

## Note importanti
- **Node 22**: Astro v6 richiede Node 22 — verifica che Node.js Selector cPanel abbia v22 disponibile
- **Build output**: `dist/client/` contiene i file statici, `dist/server/` contiene il server SSR
- **RAM**: Strapi ~400-500MB, MySQL ~200MB, resta ~1GB per OS e traffico
