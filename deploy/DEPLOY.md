# Deploy on Hostinger VPS (Ubuntu)

DNS (hPanel > Domains > DNS): A records -> 62.72.13.157
- lead      (frontend)   done
- apilead   (backend)

## 1. Server packages (skip what is already installed)
    apt update && apt install -y nginx mysql-server certbot python3-certbot-nginx
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt install -y nodejs
    npm i -g pm2

## 2. Database
    mysql -e "CREATE USER 'surfsync'@'localhost' IDENTIFIED BY 'CHOOSE_A_STRONG_PASSWORD';"
    mysql < schema.sql        # upload database/schema.sql to the server first
    mysql -e "GRANT ALL ON surfsync_leads.* TO 'surfsync'@'localhost'; FLUSH PRIVILEGES;"

## 3. Backend  (upload backend/ to /var/www/leads-backend, without node_modules and .env)
    cd /var/www/leads-backend && npm ci --omit=dev
    cp .env.production.example .env && nano .env     # fill secrets
    pm2 start src/server.js --name leads-api && pm2 save && pm2 startup

## 4. Frontend  (build locally: cd frontend && npm run build; upload dist/* to /var/www/lead)

## 5. Nginx + HTTPS
    cp deploy/nginx-lead.conf    /etc/nginx/sites-available/lead
    cp deploy/nginx-apilead.conf /etc/nginx/sites-available/apilead
    ln -s /etc/nginx/sites-available/lead /etc/nginx/sites-enabled/
    ln -s /etc/nginx/sites-available/apilead /etc/nginx/sites-enabled/
    nginx -t && systemctl reload nginx
    certbot --nginx -d lead.surfsyncinfotech.in -d apilead.surfsyncinfotech.in

## 6. Check
    curl https://apilead.surfsyncinfotech.in/api/health     -> {"ok":true}
    Ask SmartPing to whitelist 62.72.13.157 if OTP SMS is rejected.
