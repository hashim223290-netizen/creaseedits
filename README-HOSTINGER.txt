# Crease Edits — Hostinger PHP + MySQL

## Included
- All customer/admin HTML pages converted to `.php` without redesigning the UI.
- Existing CSS, JavaScript, images and product catalogue preserved.
- `/shop-api/` rewritten to use MySQL via PDO instead of JSON files.
- `database.sql` contains the schema and the existing catalogue/users/settings/contact data.
- `shop-api/config.php` is the only file you need to edit with your Hostinger MySQL credentials.

## Hostinger setup
1. In hPanel create a MySQL database and database user.
2. Open phpMyAdmin for that database and import `database.sql`.
3. Open `shop-api/config.php` in File Manager and replace the four `YOUR_HOSTINGER_...` values with your database name, username and password. Leave `DB_HOST` as `localhost` unless Hostinger shows a different host for your plan.
4. Upload the contents of this package directly into your domain's `public_html` folder.
5. Open `https://YOUR-DOMAIN/shop-api/health` and confirm it returns JSON with `ok:true` and `database:"mysql"`.
6. Open the home page and test register/login, products, cart, checkout, orders, reviews and admin dashboard.

## Existing admin account
The original admin account from the supplied website is preserved in the SQL seed. Use the credentials you already used for the original site.

## Important
Do not upload the old JSON `data` folder. The new package no longer reads it. Keep `shop-api/config.php` private and never post its database password publicly.
