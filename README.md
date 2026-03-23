# Vaidya Herbals CRM

A complete Lead Management CRM for Vaidya Herbals - a COD herbal products sales call center.

## What This App Does

- Lead management with auto-generated Order IDs (e.g. `VH-20260323-0001`)
- Role-based access control: Admin and Employee
- Lead assignment, status updates, full status history
- Follow-up reminders (Overdue / Today / Upcoming)
- Employee performance tracking with conversion rates
- Reports by date, employee, product, and city
- CSV bulk lead import with validation
- Task buckets filtered by lead status

---

## Tech Stack

- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Templating:** EJS
- **Database:** MySQL 8+
- **Auth:** Session-based with bcrypt password hashing
- **CSV Import:** csv-parser + multer

---

## Default Login

| Role  | Username | Password  |
|-------|----------|-----------|
| Admin | admin    | admin123  |

**IMPORTANT: Change the admin password immediately after first login.**

---

## Local Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Create MySQL Database

```sql
CREATE DATABASE vaidya_herbals_crm;
```

Then import the schema:

```bash
mysql -u root -p vaidya_herbals_crm < database/schema.sql
```

Or run in MySQL client:

```sql
SOURCE /path/to/database/schema.sql;
```

### 3. Configure Environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_NAME=vaidya_herbals_crm
SESSION_SECRET=your-very-long-random-secret-string
NODE_ENV=development
```

### 4. Run the App

Development (with auto-restart):
```bash
npm run dev
```

Production:
```bash
npm start
```

Visit: http://localhost:3000

The default admin account (`admin` / `admin123`) is created automatically on first run.

---

## Deployment

### Option A: VPS with PM2 + Nginx

#### 1. Install Node.js

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
```

#### 2. Install PM2

```bash
sudo npm install -g pm2
```

#### 3. Upload Project

Upload via SFTP or git clone to `/var/www/vaidya-herbals-crm`

#### 4. Install & Configure

```bash
cd /var/www/vaidya-herbals-crm
npm install --production
cp .env.example .env
nano .env   # fill in your values
```

#### 5. Start with PM2

```bash
pm2 start server.js --name "vaidya-crm"
pm2 save
pm2 startup
```

#### 6. Nginx Configuration

```nginx
server {
    listen 80;
    server_name crm.vaidyaherbals.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable and restart Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/vaidya-crm /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 7. SSL with Certbot

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d crm.vaidyaherbals.com
```

---

### Option B: cPanel Node.js Hosting

1. Login to cPanel and open **Setup Node.js App**
2. Create a new Node.js app:
   - **Node.js version:** 18+ or 20+
   - **Application mode:** Production
   - **Application root:** `/home/youraccount/vaidya-crm`
   - **Application URL:** `crm.vaidyaherbals.com` or subdomain
   - **Application startup file:** `server.js`
3. Upload your project files via File Manager or FTP
4. In cPanel **Environment Variables**, add all vars from `.env.example`
5. Click **Run NPM Install** in the Node.js app panel
6. Click **Restart** to start the app

---

## CSV Import Format

The CSV file for bulk import must have these exact column headers:

| Column | Required | Notes |
|--------|----------|-------|
| Name | Yes | Customer name |
| Phone | Yes | Phone number |
| Address | Yes | Delivery address |
| Pincode | Yes | Pincode |
| City | Yes | City |
| Product Name | Yes | Must be exact allowed value |
| Price | Yes | Numeric |
| Assigned Employee | No | Username or full name |
| Comment | No | Any text |

**Allowed Product Names (exact match required):**
- BLACK TITAN 2
- BLACK TITAN 1+1
- BLACK TITAN 2+1
- BLACK TITAN 1 + XTRA POWER 69

Download sample: `/public/sample/leads-sample.csv`

---

## Security Notes

- Change admin password immediately after first login
- Use a strong `SESSION_SECRET` (32+ random characters)
- Keep `.env` file secure and never commit it to git
- Use HTTPS in production (Certbot/SSL)
- MySQL user should have only the permissions needed for this database

---

## Project Structure

```
vaidya-herbals-crm/
├── server.js               # App entry point
├── package.json
├── .env.example
├── config/
│   └── db.js               # MySQL connection pool
├── constants/
│   ├── products.js         # Allowed product values
│   └── statuses.js         # Allowed statuses + colors
├── middleware/
│   └── auth.js             # Authentication middleware
├── routes/
│   ├── auth.js             # Login/logout routes
│   ├── admin.js            # Admin routes
│   └── employee.js         # Employee routes
├── controllers/
│   ├── authController.js
│   ├── dashboardController.js
│   ├── leadController.js
│   ├── adminController.js
│   ├── importController.js
│   ├── followupController.js
│   ├── reportController.js
│   └── performanceController.js
├── services/
│   ├── orderIdService.js   # Auto Order ID generation
│   └── csvImportService.js # CSV parsing + validation
├── views/
│   ├── login.ejs
│   ├── error.ejs
│   ├── partials/           # header, footer, sidebar, flash
│   ├── admin/              # All admin views
│   └── employee/           # All employee views
├── public/
│   ├── css/style.css
│   ├── js/main.js
│   └── sample/leads-sample.csv
└── database/
    ├── schema.sql          # MySQL schema
    └── seed.sql            # Optional seed data
```
