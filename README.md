# SWD Assignment 2

Household appliance inventory system using Next.js and MySQL.

## 1. Install Packages

```bash
npm install
```

## 2. Create The Database

Open MySQL and run the schema file:

```bash
/usr/local/mysql/bin/mysql -u root -h 127.0.0.1 -P 3306 -p < schema.sql
```

If your MySQL root user has no password, use:

```bash
/usr/local/mysql/bin/mysql -u root -h 127.0.0.1 -P 3306 < schema.sql
```

## 3. Create `.env`

Create a `.env` file in the project root and add your database settings:

```text
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=household_inventory
DB_PORT=3306
HOST=127.0.0.1
PORT=3000
```

## 4. Run The App

For development:

```bash
npm run dev
```

For production:

```bash
npm run build
npm start
```

Then open:

```text
http://127.0.0.1:3000
```

## Pages

- `/` home
- `/add` add appliance
- `/search` search by serial number
- `/update` update by serial number
- `/delete` delete by serial number
