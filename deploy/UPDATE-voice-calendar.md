# Put the new features live (welcome screen, budget cards, voice note, call calendar)

Do the steps in order. Each one only touches this project. Your live `.env` and port (4177) are not changed.
Do not copy the other files in `deploy/` to the server.

## 1. On the server: take a backup

    ssh root@62.72.13.157
    cp -r /var/www/lead /root/lead-backup
    cp -r /var/www/leads-backend/src /root/leads-src-backup
    cp /etc/nginx/sites-available/apilead /root/apilead-backup

## 2. On your PC (PowerShell, inside the project folder): upload the backend files

    scp backend\src\routes\api.js root@62.72.13.157:/var/www/leads-backend/src/routes/
    scp backend\src\services\crm.js root@62.72.13.157:/var/www/leads-backend/src/services/
    scp database\schema.sql root@62.72.13.157:/root/deploy/schema.sql

## 3. On the server: add the new table, allow voice uploads, restart

The first command asks for the MySQL root password. It only adds the new table `lead_extras`.

    mysql -u root -p < /root/deploy/schema.sql
    sed -i 's/client_max_body_size 100k;/client_max_body_size 3m;/' /etc/nginx/sites-available/apilead
    nginx -t && systemctl reload nginx
    pm2 restart leads-api
    curl https://apilead.surfsyncinfotech.in/api/health

The last command must print {"ok":true}. If it does not, use "Undo" below.

## 4. On your PC: upload the page

    cd frontend
    npm run build
    cd ..
    scp -r frontend\dist\* root@62.72.13.157:/var/www/lead/

## 5. On the server: fix file permissions

    chown -R www-data:www-data /var/www/lead && chmod -R a+rX /var/www/lead

## 6. Check

Open https://lead.surfsyncinfotech.in on a phone, press Ctrl+Shift+R on a computer, and send one real enquiry
with a voice note. Check it in the CRM and tap the voice link.

## Undo

On the server:

    cp -r /root/lead-backup/. /var/www/lead/
    cp -r /root/leads-src-backup/. /var/www/leads-backend/src/
    cp /root/apilead-backup /etc/nginx/sites-available/apilead
    nginx -t && systemctl reload nginx
    pm2 restart leads-api
