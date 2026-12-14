# SurfSync leads page: what we built and how

Written on 14 December 2026, in simple language.

## 1. What this project is

It is a one-page website that collects enquiries for SurfSync Infotech. A person sees our ad, opens the page, answers a few questions, and our team calls them back.

| Item | Address |
| --- | --- |
| Page people visit | https://lead.surfsyncinfotech.in |
| Server behind it | https://apilead.surfsyncinfotech.in |
| Code | https://github.com/SurfSyncInfotech/surfsync-lead-form- |

The project is live and working.

## 2. What we built

A visitor goes through 10 screens, one at a time.

1. **Welcome:** logo, headline, company video and a Get Started button.
2. **Service:** website or app.
3. **Details:** name, mobile number and email.
4. **OTP:** a 6-digit code sent by SMS, to check the number is real.
5. **Type:** what kind of website or app.
6. **Budget:** from ₹25,000 to ₹3,00,000 and above.
7. **Start time:** immediately, in a few weeks or months, or just exploring.
8. **Current setup:** whether they already have a website or app.
9. **Requirements:** a box to describe the project.
10. **Thank you:** what happens next.

### What happens behind the screens

1. Name, email and number are saved as soon as the person asks for the code. So we keep them even if the person leaves halfway.
2. The SMS company sends the code.
3. The person types the code and the server checks it.
4. The answers are saved in our database.
5. A copy goes to our CRM (the system where the team sees leads).
6. If the person came from an ad link with tracking tags, we save which ad it was.

### Look and feel

- White background with orange, black and blue, like the company website.
- A shutter that rolls up when the screen changes.
- A moving logo, a progress bar and a rotating rocket in the corner on wide screens.
- Simple line icons instead of emojis.
- A layout that fits both phones and computers.

### Safety built in

- A code works for 10 minutes and allows 4 tries.
- A new code can be asked after 60 seconds, at most 5 times an hour.
- Too many requests from one place are blocked.
- Codes are stored scrambled, not as plain numbers.
- The CRM key and SMS password are used only by the server, never by the visitor's browser.

## 3. How we did it, step by step

Most of the work was done on 11 December 2026. Claude (an AI assistant) wrote the code, and we gave feedback and ran the server commands.

1. **Planned it.** We listed the questions for websites and apps, using another enquiry page as a reference. We dropped the "Under ₹25,000" budget choice.
2. **Built the first version.** We made the screens, the server and the database, then tested saving a lead and sending it to the CRM.
3. **Changed the design.** The first look was dark and plain. We changed it to the company colours and made the logo bigger and animated.
4. **Added the video** and a sharper logo from the company website.
5. **Turned on real SMS** using the approved message text.
6. **Improved the animation** over several rounds: the rotating corner and the shutter.
7. **Put it online** on our Hostinger server.
8. **Fixed problems** that showed up online (table below).

### Problems we hit and how we fixed them

| What we saw | Why it happened | What we did |
| --- | --- | --- |
| "Cannot reach the server" on our computer | The two programs were not running | Started them again |
| White page online (error 403) | The web server was not allowed to read the files | Gave it permission |
| OTP failed online | Another app was already using port 4000 | Moved our server to port 4177 |
| Requests still went to another site | The secure (HTTPS) setup for our address was missing | Reinstalled the certificate |
| Error 500 when sending the OTP | The server could not log in to the database | Changed the database connection setting |
| Form boxes cut off on phones | Boxes were wider than the card | Fixed the phone layout |

## 4. Tools and technology used

The project has three parts. The **frontend** is what people see, the **backend** is the server that does the work, and the **database** stores the leads.

| Tool | What it does for us |
| --- | --- |
| React | Builds the screens |
| Vite | Runs the page while we work and packs it for going online |
| Framer Motion | Makes the animations |
| React Icons | Supplies the icons |
| CSS and the Inter font | Colours, layout and lettering |
| Node.js and Express | Run the backend |
| MySQL | The database |
| mysql2 | Lets the backend talk to MySQL |
| jsonwebtoken | Remembers that a number was verified, for 2 hours |
| Helmet, CORS, express-rate-limit | Protect the backend |
| dotenv | Reads private settings from a `.env` file |
| SmartPing | Sends the OTP SMS |
| PatronPing CRM | Receives the leads for the team |
| Hostinger VPS (Ubuntu) | Our rented server |
| Nginx | Sends each web address to the right place |
| PM2 | Keeps the backend running |
| Certbot (Let's Encrypt) | Free HTTPS certificate |
| Git and GitHub | Keep the code and its history |
| Claude Code | The AI assistant that wrote the code with us |

### Where things are in the code

| Folder or file | What is inside |
| --- | --- |
| `frontend/src/App.jsx` | All the screens |
| `frontend/src/config.js` | Questions and answer choices |
| `frontend/src/styles.css` | Design |
| `frontend/public` | Logo and video |
| `backend/src/routes/api.js` | The three requests: send OTP, check OTP, submit |
| `backend/src/services` | OTP, SMS and CRM code |
| `database/schema.sql` | Two tables: `leads` and `otp_requests` |
| `deploy` | Notes and settings for going online |

## 5. How to run and change it

### Run it on your computer

You need Node.js and MySQL installed. The first time, copy `backend/.env.example` to `backend/.env` and fill it in. Then run these inside the `backend` folder:

```bash
npm install
npm run db:init
```

Start the backend, inside the `backend` folder:

```bash
npm start
```

Start the page, inside the `frontend` folder, in a second window:

```bash
npm install
npm run dev
```

Then open http://localhost:5173. Setting `SMS_MOCK=true` shows the code on screen in the backend window instead of sending an SMS.

### Change common things

- **Questions or choices:** edit `frontend/src/config.js`.
- **Video:** replace `frontend/public/company-video.mp4`.
- **Colours:** edit `frontend/src/styles.css`.
- **SMS wording:** it must match the approved template exactly, or the SMS is blocked.

### Update the live page

On your computer, inside the project folder:

```bash
cd frontend
npm run build
cd ..
scp -r frontend/dist/* root@62.72.13.157:/var/www/lead/
```

Then on the server:

```bash
chown -R www-data:www-data /var/www/lead && chmod -R a+rX /var/www/lead
```

### Update the live backend

Upload the changed files to `/var/www/leads-backend/`, then on the server:

```bash
pm2 restart leads-api --update-env
pm2 logs leads-api --lines 30 --nostream
```

## 6. Things to know and what is left

### Important warnings

- **The server runs many other apps.** Our backend uses port 4177. Do not edit other apps' settings.
- **The files in `deploy` are out of date.** They still say port 4000. Do not copy them over the live Nginx settings, or the page will stop working.
- **Some passwords were typed into chat.** It is safer to change the database and SMS passwords when convenient, and update the server's `.env` at the same time.
- **A CRM key is written in the example settings files** that are saved in the code history. It is safer to get a new key and keep it only in `.env`.

### Optional things to do later

- Delete the test lead "TEST Lead Ignore" from the CRM, if it is still there.
- Make the video smaller (now about 28 MB), so it loads faster on phones.
- Update the port in the `deploy` files to 4177.

If an SMS ever stops arriving, read the backend log. SmartPing may need to allow our server address, 62.72.13.157.
