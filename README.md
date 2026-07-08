# EMS — Employee Management System

A production-ready, full-stack Employee Management System built with **PHP + MySQL** backend and a **Vanilla JavaScript SPA** frontend. Features secure session-based authentication, role-based access control, and a complete CRUD dashboard — no external frameworks required.

---

## Table of Contents

- [Quick Start](#quick-start)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
  - [Required Software](#required-software)
  - [Required VS Code Extensions](#required-vs-code-extensions)
  - [Verify Installations](#verify-installations)
- [Installation & Setup](#installation--setup)
  - [Step 1 — Get the project](#step-1--get-the-project)
  - [Step 2 — Install PHP](#step-2--install-php)
  - [Step 3 — Configure php.ini](#step-3--configure-phpini)
  - [Step 4 — Verify MySQL is running](#step-4--verify-mysql-is-running)
  - [Step 5 — Create the database](#step-5--create-the-database)
  - [Step 6 — Verify the database](#step-6--verify-the-database)
- [Configuration](#configuration)
  - [Database credentials](#database-credentials)
  - [VS Code settings](#vs-code-settings)
- [Running the Application](#running-the-application)
  - [Method 1 — PHP Server Extension](#method-1--php-server-extension-recommended)
  - [Method 2 — VS Code Terminal](#method-2--vs-code-integrated-terminal)
  - [Method 3 — XAMPP](#method-3--xampp)
  - [Stopping the server](#stopping-the-server)
- [First-Time Login](#first-time-login)
- [How to Use](#how-to-use)
- [Database Schema](#database-schema)
- [API Endpoints](#api-endpoints)
- [Role Permissions](#role-permissions)
- [Security](#security)
- [Troubleshooting](#troubleshooting)

---

## Quick Start

Already have PHP + MySQL installed? Run these commands and you're live:

```bash
# 1. Import the database (run once)
mysql -u root -p < C:\Task\EMS\schema.sql

# 2. Start the PHP server
php -S localhost:8080 -t C:\Task\EMS

# 3. Open in browser
http://localhost:8080

# 4. Sign up with Role = ADMIN to create your first account
```

---

## Features

| Feature | Description |
|---|---|
| **Secure Authentication** | Sign up, sign in, sign out with PHP native sessions |
| **Role-Based Access** | `ADMIN` and `USER` roles, enforced at the server level |
| **Employee CRUD** | Create, Read, Update, Delete employees with modal forms |
| **Live Search** | Real-time search by name or email |
| **Department Filter** | Filter table by department via dropdown |
| **Dashboard Stats** | Total employees, departments, average salary, hired this year |
| **Welcome Transition** | Animated welcome screen after login |
| **Toast Notifications** | Success/error feedback on every action |
| **Responsive UI** | Dark navy/blue theme, works on desktop and mobile |
| **Protected REST API** | All endpoints require session; DELETE requires ADMIN role |
| **SQL Injection Protection** | 100% parameterized PDO queries |
| **XSS Protection** | All dynamic HTML output is escaped |

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript | Single-page app, no framework |
| Backend | PHP 8.0+ OOP with PDO | REST API, session management |
| Database | MySQL 8.0+ | Data persistence |
| Auth | PHP Sessions | Stateful session-based auth |
| Styling | CSS3 Flexbox + Grid | Responsive dark corporate UI |

---

## Project Structure

```
EMS/
├── README.md               # This file
├── schema.sql              # Run once — creates DB, tables, seed data
│
├── core/
│   ├── db.php              # Database class — PDO singleton connection
│   └── middleware.php      # sendCorsHeaders() · requireAuth() · requireRole()
│
├── api/
│   ├── auth.php            # POST signup · POST signin · POST signout · GET check
│   └── employees.php       # GET list · POST create · PUT update · DELETE remove
│
├── index.html              # SPA entry point — contains all 3 views inline
│
├── css/
│   └── styles.css          # All styles — dark theme, layout, components
│
└── js/
    └── app.js              # Auth module · Employees module · Dashboard · Toast
```

---

## Prerequisites

### Required Software

| Software | Minimum Version | Download Link |
|---|---|---|
| **PHP** | 8.0+ | https://windows.php.net/download/ |
| **MySQL** | 8.0+ | https://dev.mysql.com/downloads/mysql/ |
| **MySQL Workbench** *(optional)* | Any | https://dev.mysql.com/downloads/workbench/ |
| **VS Code** | Any | https://code.visualstudio.com/ |

### Required VS Code Extensions

Install all of these from the VS Code Extensions panel (`Ctrl + Shift + X`):

| Extension | Publisher | Purpose |
|---|---|---|
| **PHP Server** | brapifra | Run PHP built-in server from VS Code |
| **PHP Intelephense** | Ben Mewburn | PHP code intelligence, autocomplete |
| **MySQL** | cweijan | View/query MySQL directly in VS Code |

> **How to install:** Press `Ctrl + Shift + X` → search the extension name → click **Install**

### Verify Installations

Open a terminal and run each command to confirm everything is ready:

```bash
# Check PHP
php -v
# Expected: PHP 8.x.x (cli) ...

# Check PHP has PDO MySQL
php -r "echo extension_loaded('pdo_mysql') ? 'PDO MySQL: OK' : 'PDO MySQL: MISSING';"
# Expected: PDO MySQL: OK

# Check MySQL CLI
mysql --version
# Expected: mysql  Ver 8.x.x ...
```

> **Note:** If `php` is not recognized after installing, close and reopen your terminal — the PATH update requires a fresh terminal session.

---

## Installation & Setup

### Step 1 — Get the project

Place or clone the project at:
```
C:\Task\EMS\
```

Your folder should look like:
```
C:\Task\EMS\
├── schema.sql
├── core\
├── api\
├── index.html
├── css\
└── js\
```

---

### Step 2 — Install PHP

> **Skip this step if `php -v` already works in your terminal.**

**On Windows:**

1. Open https://windows.php.net/download/
2. Download **PHP 8.2 x64 Thread Safe** → ZIP file
3. Extract the ZIP to `C:\php\`
4. Add PHP to your PATH:
   - Press `Win + R` → type `sysdm.cpl` → click OK
   - Go to **Advanced** tab → click **Environment Variables**
   - Under **User variables** → select `Path` → click **Edit**
   - Click **New** → type `C:\php` → click OK on all dialogs
5. **Close and reopen** your terminal for PATH to take effect
6. Verify:
   ```bash
   php -v
   ```

---

### Step 3 — Configure php.ini

> **Skip this step if `php -r "echo extension_loaded('pdo_mysql') ? 'OK' : 'MISSING';"` returns `OK`.**

1. Open `C:\php\` in File Explorer
2. Find `php.ini-development` → copy it → rename the copy to **`php.ini`**
3. Open `php.ini` in VS Code or Notepad
4. Press `Ctrl + F`, search for `extension_dir` and make sure this line is uncommented:
   ```ini
   extension_dir = "ext"
   ```
5. Search for each line below and remove the `;` at the start:

   ```ini
   ;extension=pdo_mysql     →    extension=pdo_mysql
   ;extension=mysqli        →    extension=mysqli
   ;extension=openssl       →    extension=openssl
   ;extension=mbstring      →    extension=mbstring
   ```

6. Save the file
7. Verify:
   ```bash
   php -r "echo extension_loaded('pdo_mysql') ? 'PDO MySQL: OK' : 'PDO MySQL: MISSING';"
   ```
   Expected output: `PDO MySQL: OK`

---

### Step 4 — Verify MySQL is running

Before importing the database, confirm MySQL is active:

**If using MySQL Workbench (standalone):**
- Open MySQL Workbench → double-click your connection
- If it opens without error, MySQL is running ✅
- If it fails → open **Services** (`Win + R` → `services.msc`) → find **MySQL80** → click **Start**

**If using XAMPP:**
- Open XAMPP Control Panel → click **Start** next to **MySQL**
- Green indicator = running ✅

**If using WAMP:**
- Click the WAMP tray icon → it should be green
- If orange/red → click it → **Start All Services**

---

### Step 5 — Create the database

Run `schema.sql` using one of these methods:

**Option A — MySQL Workbench** *(recommended)*
1. Open MySQL Workbench → connect to your server
2. Click `File` → `Open SQL Script`
3. Navigate to `C:\Task\EMS\schema.sql` → click **Open**
4. Press **`Ctrl + Shift + Enter`** to execute all
5. Watch the Output panel — all statements should show green ✅

**Option B — VS Code MySQL Extension**
1. Install the **MySQL** extension by cweijan
2. Connect to your server in the MySQL panel
3. Right-click `schema.sql` in the explorer → **Run MySQL Query**

**Option C — Terminal / CLI**
```bash
mysql -u root -p < C:\Task\EMS\schema.sql
```
Enter your MySQL password when prompted.

**Option D — phpMyAdmin** (XAMPP/WAMP users)
1. Open `http://localhost/phpmyadmin`
2. Click the **Import** tab at the top
3. Click **Choose File** → select `schema.sql`
4. Scroll down → click **Go**

---

### Step 6 — Verify the database

After running `schema.sql`, confirm everything was created:

**In MySQL Workbench:**
1. Click the **Schemas** tab (left panel)
2. Refresh with the refresh icon 🔄
3. You should see `employee_db` with:
   ```
   employee_db
   ├── Tables
   │   ├── employees   (8 rows of sample data)
   │   └── users       (empty — you create accounts via the app)
   ```

**Or run this SQL query to confirm:**
```sql
USE employee_db;
SELECT COUNT(*) AS total_employees FROM employees;
-- Expected result: 8
```

---

## Configuration

### Database credentials

Open **`core/db.php`** and update lines 14–18:

```php
private const DB_HOST = '127.0.0.1';   // MySQL server host
private const DB_PORT = '3306';         // MySQL port (default: 3306)
private const DB_NAME = 'employee_db';  // Leave as-is
private const DB_USER = 'root';         // Your MySQL username
private const DB_PASS = 'root';         // Your MySQL password
```

**Credentials by setup type:**

| Your Setup | DB_HOST | DB_USER | DB_PASS |
|---|---|---|---|
| MySQL Workbench / Standalone | `127.0.0.1` | `root` | your install password |
| XAMPP | `localhost` | `root` | `''` *(empty)* |
| WAMP | `localhost` | `root` | `''` *(empty)* |
| Laragon | `localhost` | `root` | `''` *(empty)* |
| Custom MySQL user | your host | your username | your password |

---

### VS Code settings

Configure the PHP Server extension so it knows where PHP is installed.

**Option A — Via Settings UI:**
1. Press `Ctrl + ,` to open Settings
2. Search: `phpserver.phpPath`
3. Set value to: `C:\php\php.exe`
4. Search: `phpserver.port`
5. Set value to: `8080`

**Option B — Edit settings.json directly:**
1. Press `Ctrl + Shift + P`
2. Type: `Open User Settings JSON` → Enter
3. Add these lines inside the `{ }`:

```json
{
  "phpserver.phpPath": "C:\\php\\php.exe",
  "phpserver.port": 8080
}
```

> If your `settings.json` already has other settings, add the two lines above inside the existing `{ }` block, separated by commas.

---

## Running the Application

### Method 1 — PHP Server Extension *(Recommended)*

Best for day-to-day development — one click to start.

1. Make sure VS Code is open with the `C:\Task\EMS` folder
2. In the **Explorer** panel, right-click `index.html`
3. Click **"PHP Server: Serve project"**
4. Your browser opens automatically at `http://localhost:8080`
5. The terminal shows live request logs as you use the app

> If "PHP Server: Serve project" does not appear → confirm the extension is installed and VS Code has been restarted.

---

### Method 2 — VS Code Integrated Terminal

Best when you want to see PHP error logs directly.

1. Open VS Code terminal: `` Ctrl + ` ``
2. Run:
   ```bash
   php -S localhost:8080 -t C:\Task\EMS
   ```
3. Open your browser → `http://localhost:8080`
4. Live request logs appear in the terminal:
   ```
   [2026-07-01 10:00:05] 127.0.0.1:52341 [200]: GET /
   [2026-07-01 10:00:05] 127.0.0.1:52342 [200]: GET /api/auth.php?action=check
   ```

> **Port already in use?** Change `8080` to any free port, e.g. `php -S localhost:9090 -t C:\Task\EMS`, then open `http://localhost:9090`

---

### Method 3 — XAMPP

Best if you already use XAMPP for other projects.

1. Open **XAMPP Control Panel** → click **Start** next to Apache
2. Copy the entire project folder into:
   ```
   C:\xampp\htdocs\EMS\
   ```
3. Open browser → `http://localhost/EMS`

> Make sure the project is inside `htdocs\EMS\` not `htdocs\Task\EMS\`

---

### Stopping the server

| Method | How to stop |
|---|---|
| PHP Server Extension | Click **"PHP Server: Stop"** in the status bar (bottom of VS Code) |
| Terminal (`php -S`) | Click inside the terminal → press `Ctrl + C` |
| XAMPP | Open XAMPP Control Panel → click **Stop** next to Apache |

---

## First-Time Login

The database ships with **no users** — you must create your first account through the app.

1. Open `http://localhost:8080`
2. Click **"Create one"** to go to the Sign-Up form
3. Fill in:

   | Field | Suggested value |
   |---|---|
   | Username | `admin` |
   | Email | `admin@company.com` |
   | Password | `Admin@1234` *(min. 8 characters)* |
   | Role | **ADMIN** ← important for full access |

4. Click **Create Account** → green success message appears
5. You are redirected to Sign In automatically
6. Sign in with your new credentials
7. The **Dashboard** loads with 8 sample employees

> Create a second account with **Role: USER** to test the permission restrictions.

---

## How to Use

### Sign In / Sign Up
- The landing page shows the **Sign In** form by default
- Click **"Create one"** to toggle to the Sign-Up form
- Click **"Sign In"** link to toggle back
- After login, a **Welcome screen** appears briefly then loads the Dashboard

### Dashboard Overview
- **Stats row** at the top shows: total employees, departments, avg salary, hired this year
- **Search bar** — type any name or email to filter the table in real time
- **Department dropdown** — filter by specific department
- **Employee table** — sorted alphabetically by last name

### Add Employee
1. Click **+ Add Employee** (top right)
2. Fill in the modal form:
   - **First Name**, **Last Name**, **Email** — required fields
   - **Department** — optional, type or pick from autocomplete
   - **Salary** — optional, numbers only
   - **Hire Date** — optional, date picker
3. Click **Save Employee**
4. Table refreshes and stats update automatically

### Edit Employee
1. Click **Edit** on any row
2. The same form opens pre-filled with existing data
3. Change any field → click **Update Employee**

### Delete Employee *(ADMIN only)*
1. Click **Delete** on any row
2. A confirmation dialog shows the employee name
3. Click **Delete** to confirm — action cannot be undone
4. **Note:** The Delete button is hidden for USER role accounts

### Sign Out
- Click **Sign out** in the top-right corner of the header
- Session is destroyed server-side
- Redirects back to the Sign In page

---

## Database Schema

### Table: `users`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INT | PK, Auto Increment | Unique user ID |
| `username` | VARCHAR(50) | UNIQUE, NOT NULL | Login username |
| `email` | VARCHAR(100) | UNIQUE, NOT NULL | User email address |
| `password_hash` | VARCHAR(255) | NOT NULL | BCRYPT hashed password |
| `role` | VARCHAR(20) | DEFAULT 'USER' | `ADMIN` or `USER` |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Account creation time |

### Table: `employees`

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INT | PK, Auto Increment | Unique employee ID |
| `first_name` | VARCHAR(50) | NOT NULL | First name |
| `last_name` | VARCHAR(50) | NOT NULL | Last name |
| `email` | VARCHAR(100) | UNIQUE, NOT NULL | Work email |
| `department` | VARCHAR(50) | NULL | Department name |
| `salary` | DECIMAL(10,2) | NULL | Annual salary |
| `hire_date` | DATE | NULL | Date of joining |
| `created_at` | TIMESTAMP | DEFAULT NOW() | Record created time |
| `updated_at` | TIMESTAMP | ON UPDATE NOW() | Last modified time |

---

## API Endpoints

### Auth — `api/auth.php`

| Method | URL | Auth Required | Description |
|---|---|---|---|
| `POST` | `api/auth.php?action=signup` | No | Register a new user |
| `POST` | `api/auth.php?action=signin` | No | Sign in, start session |
| `POST` | `api/auth.php?action=signout` | No | Destroy session |
| `GET` | `api/auth.php?action=check` | No | Check if session is active |

**Signup request body:**
```json
{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "MyPass@123",
  "role": "USER"
}
```

**Signin request body:**
```json
{
  "identifier": "john_doe",
  "password": "MyPass@123"
}
```

**Successful signin response:**
```json
{
  "status": "success",
  "message": "Login successful.",
  "data": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "role": "USER"
  }
}
```

---

### Employees — `api/employees.php`

> All routes require an active session. DELETE additionally requires ADMIN role.

| Method | URL | Role Required | Description |
|---|---|---|---|
| `GET` | `api/employees.php` | Any | Get all employees |
| `POST` | `api/employees.php` | Any | Create new employee |
| `PUT` | `api/employees.php?id=5` | Any | Update employee by ID |
| `DELETE` | `api/employees.php?id=5` | ADMIN only | Delete employee by ID |

**Create / Update request body:**
```json
{
  "firstName": "Alice",
  "lastName":  "Johnson",
  "email":      "alice@company.com",
  "department": "Engineering",
  "salary":     95000,
  "hireDate":   "2021-03-15"
}
```

**Success response:**
```json
{
  "status": "success",
  "message": "Employee created successfully.",
  "data": {
    "id": 9,
    "firstName": "Alice",
    "lastName": "Johnson",
    "email": "alice@company.com",
    "department": "Engineering",
    "salary": 95000,
    "hireDate": "2021-03-15",
    "createdAt": "2026-07-01 10:00:00"
  }
}
```

**Error responses:**

| HTTP Code | code | When it happens |
|---|---|---|
| 400 | `MISSING_FIELDS` | Required fields not provided |
| 400 | `INVALID_EMAIL` | Email format invalid |
| 401 | `UNAUTHENTICATED` | No active session |
| 403 | `FORBIDDEN` | USER trying to DELETE |
| 404 | `NOT_FOUND` | Employee ID does not exist |
| 409 | `DUPLICATE_EMAIL` | Email already in use |
| 500 | `DB_ERROR` | Database operation failed |

---

## Role Permissions

| Action | USER | ADMIN |
|---|---|---|
| Sign up | ✅ | ✅ |
| Sign in / Sign out | ✅ | ✅ |
| View all employees | ✅ | ✅ |
| Add new employee | ✅ | ✅ |
| Edit employee | ✅ | ✅ |
| Delete employee | ❌ 403 Forbidden | ✅ |
| See Delete button in UI | ❌ Hidden | ✅ Visible |

> The role restriction on DELETE is enforced **server-side** — removing the button from HTML does not bypass it.

---

## Security

| Threat | Implementation |
|---|---|
| **SQL Injection** | All queries use PDO prepared statements with bound parameters |
| **Session Fixation** | `session_regenerate_id(true)` called on every successful login |
| **Password Storage** | `password_hash()` with `PASSWORD_BCRYPT`, cost factor 12 |
| **XSS** | All dynamic values passed through `esc()` before rendering in HTML |
| **Unauthorized API Access** | `requireAuth()` called at top of every employee endpoint |
| **Privilege Escalation** | `requireRole('ADMIN')` enforced server-side before any DELETE |
| **CORS Preflight** | OPTIONS requests returned with 200 and correct headers, then `exit` |
| **Error Leakage** | Exceptions logged via `error_log()`, only generic message sent to client |
| **Clickjacking** | `X-Frame-Options: DENY` header on all API responses |

---

## Troubleshooting

### "Database connection failed" on page load
- Check credentials in `core/db.php` match your MySQL username/password
- Verify MySQL service is running (see [Step 4](#step-4--verify-mysql-is-running))
- Run `schema.sql` if you haven't already (see [Step 5](#step-5--create-the-database))
- Check MySQL is listening on port `3306`: open MySQL Workbench → test connection

### PHP code appears as plain text in the browser
- You opened `index.html` directly with Live Server or by double-clicking
- **Fix:** Use the PHP Server extension or `php -S` command — Live Server does not execute PHP

### "PHP Server: Serve project" missing from right-click menu
- The PHP Server extension is not installed → install it (`Ctrl + Shift + X` → search `brapifra`)
- Or VS Code was not restarted after install → close and reopen VS Code

### `php` is not recognized in terminal
- PHP is not in your PATH → re-do [Step 2](#step-2--install-php)
- You did not open a new terminal after updating PATH → close terminal and reopen

### `PDO MySQL: MISSING` when checking extensions
- `php.ini` was not created → copy `php.ini-development` to `php.ini` in `C:\php\`
- `extension=pdo_mysql` line still has `;` → remove it and save
- `extension_dir = "ext"` is commented out → uncomment it

### Port 8080 is already in use
- Change the port: `php -S localhost:9090 -t C:\Task\EMS`
- Or stop the other process using port 8080: open Task Manager → find the process

### Sign in says "Invalid username or password" but credentials are correct
- The `users` table is empty — you need to sign up first
- Make sure you are typing the exact username (case-sensitive)
- Check MySQL Workbench → `employee_db` → `users` table has your account

### DELETE returns 403 Forbidden
- Your account has role `USER` — only `ADMIN` can delete
- Fix: sign up a new account with **Role: ADMIN**, or update your existing account in MySQL:
  ```sql
  UPDATE users SET role = 'ADMIN' WHERE username = 'your_username';
  ```

### Session lost immediately after login
- You must access the app via `http://localhost:8080` — not via `file://`
- Browser must allow cookies for `localhost`
- Try a different browser if the issue persists

---

## Browser Compatibility

| Browser | Supported |
|---|---|
| Chrome 90+ | ✅ |
| Firefox 88+ | ✅ |
| Edge 90+ | ✅ |
| Safari 14+ | ✅ |
| Internet Explorer | ❌ Not supported |
