# Book2Me Java

Java 21 recreation of the Hotel UiTM Book2Me project. The server uses Java's built-in `HttpServer`, JDBC, and MySQL Connector/J. The original React interface and its images are included as source and as prebuilt static resources; Node.js is not needed to run the application.

The simulator UI and its event-injection code were removed as requested.

## Requirements

- Java 21
- Maven
- MySQL 8.0+ (or a compatible MariaDB server)

## Set up MySQL

### Option A: MySQL and phpMyAdmin with Docker (recommended for local development)

Install and start Docker Desktop, then copy `.env.example` to `.env` and replace the example value with a strong local password. Keep `.env` private; it is excluded by `.gitignore`.

From the project folder, start MySQL and phpMyAdmin:

```powershell
docker compose up -d
```

Open `http://localhost:8080` and log in with username `root` and the password from `.env`. Import `uitm_hotel.sql` first and `java_schema_additions.sql` second using phpMyAdmin's **Import** tab. The original schema drops and recreates its tables, so only run it against a fresh database or after backing up data.

For an existing database, back it up and import `hotel_inventory_migration.sql` once to add the 40 room IDs and four halls supplied for this project. The migration keeps the room and hall IDs, remaps their types/names, and removes only the explicitly identified demo booking `B002` for the old H01 venue. On a fresh database, the backend seeds the same room and hall catalog automatically.

For an existing database that already has `java_schema_additions.sql` applied, the backend adds the refund audit fields and refunded/forfeited payment statuses, plus a booking cancellation reason used to distinguish customer cancellations, admin cancellations, and payment timeouts. The configured database account therefore needs permission to alter the `payments` and `bookings` tables. If it does not, back up the database and run `refund_policy_migration.sql` once using a database administrator account.

Expired five-minute payment holds are retained as timed-out bookings in customer history and the admin booking list. Completed stays, customer cancellations, admin cancellations, refunds, no-refund cancellations, and timeouts are shown as separate booking statuses.

Set `db.host=localhost`, `db.port=3306`, `db.name=uitm_hotel_db`, `db.username=root`, and `db.password` to that same password in `src/main/resources/application.properties`. Keep `db.allowPublicKeyRetrieval=true` for this local Docker setup; only enable it for a trusted local database connection. The container exposes its ports only on this computer and keeps database data in a Docker volume.

Stop the containers with `docker compose down`. This preserves database data. To permanently erase the database volume as well, use `docker compose down -v`.

### Option B: Use an existing MySQL installation

Run both scripts, in order, from **Windows Command Prompt** (or a MySQL-aware terminal):

```cmd
mysql -u root -p < uitm_hotel.sql
mysql -u root -p < java_schema_additions.sql
```

`uitm_hotel.sql` is the original schema. The additions script adds the columns and entities needed for fields represented in the Flask JSON data but absent from that SQL schema, including the refund audit fields. On first startup, the Java application seeds demonstration records when the corresponding tables are empty. For existing databases, back up your data, then apply `hotel_inventory_migration.sql` once to migrate the rooms and halls to the supplied inventory.

The original schema drops and recreates its tables. Run it only when setting up a fresh database or after backing up any existing data. The additions script is intended to run once after the original schema.

The checkout in this project is simulated and is not connected to a payment provider. Eligible cancellations record the full refund amount and date in the payment history; actually sending money back requires a provider integration.

Edit `src/main/resources/application.properties` to set the MySQL host, port, database name, username, password, and HTTP server host/port. The defaults listen on port `5000`.

## Run from VS Code

1. Open this folder in VS Code.
2. Ensure the Java extension uses Java 21. This workspace points to the installed JDK in `.vscode/settings.json`; adjust that path if Java 21 is installed elsewhere.
3. Use **Terminal → Run Task → Book2Me: Start Java server (JDK 21)**. The task currently uses the JDK and Maven paths installed on this computer; update those paths in `.vscode/tasks.json` if they differ.
4. Alternatively, open **Terminal → New Terminal** at the project root, ensure `java -version` reports Java 21 and Maven is on `PATH`, then run:

   ```powershell
   mvn clean package
   mvn exec:java -Dexec.mainClass=com.book2me.HotelServer
   ```

5. Open `http://localhost:5000` in a browser.

The bundled frontend is already compiled into `src/main/resources/public`; no Node.js installation or frontend build is required to run the Java application.

## Start the JSP frontend and servlet API together on Windows

After MySQL has been set up and the schema scripts have been imported once, double-click `run-book2me.bat` in the project folder. It builds the JSP WAR, starts the Docker MySQL container when needed, deploys the app to Tomcat, and opens the frontend when the API is responding. The launcher reads `MYSQL_ROOT_PASSWORD` from the root `.env` file and passes it to the servlet app as `BOOK2ME_DB_PASSWORD`. The script uses the Java 21, Maven, and Tomcat locations configured on this computer; update the `JAVA_HOME`, `MAVEN_HOME`, or `TOMCAT_HOME` values near the top if your installations differ.

The JSP frontend and servlet API run together at `http://127.0.0.1:8081/book2me-jsp-frontend/`. Port 8081 avoids the phpMyAdmin page, which uses port 8080. Docker Desktop must be running when the launcher needs to start MySQL. Tomcat keeps running after the launcher window closes; stop it with `%TOMCAT_HOME%\bin\shutdown.bat` and stop the database with `docker compose down` from the project folder.

## Run from NetBeans

1. Choose **File → Open Project** and select this folder (or its `pom.xml`).
2. Allow NetBeans to load the Maven project and dependencies.
3. Run `mvn clean package`, then run the main class `com.book2me.HotelServer` with the Maven command above, or use NetBeans' Maven goals to execute `exec:java`.
4. Open `http://localhost:5000` in a browser.

## Project mapping

| Original project file(s) | Java project equivalent |
| --- | --- |
| `backend/app.py` | `jsp-frontend/src/main/java/com/book2me/servlet/Book2MeServlet.java`, `src/main/java/com/book2me/controller/ApiHandler.java`, and the feature controllers |
| `backend/database.json` and Flask `seed_database()` | `src/main/java/com/book2me/JsonStore.java` using JDBC, plus first-run demo seeding |
| `uitm_hotel.sql` | Preserved as-is; `java_schema_additions.sql` supplies fields/tables missing from the original SQL |
| `server.ts` and `frontend/src/db.ts` | Replaced by the Java HTTP API and JDBC store |
| `frontend/src/App.tsx`, `frontend/src/components/`, `frontend/src/assets/` | Retained as browser-side UI source; production files are under `src/main/resources/public/` |
| `simulateFrontend/` and simulator hooks | Removed as requested |
| Flask `requirements.txt` / `run.bat` / `run.sh` | Maven `pom.xml` and `com.book2me.HotelServer` |

## Java package layout

- `jsp-frontend/src/main/java/com/book2me/servlet/` contains `Book2MeServlet`, `Book2MeStartupListener`, and `ServletHttpExchange`.
- `src/main/java/com/book2me/controller/` contains `ApiHandler`, `ApiController`, and the 12 feature controllers.
- `src/main/java/com/book2me/model/` contains typed models for customers, bookings, payments, assets, staff operations, feedback, tickets, invoices, and logins.
- `src/main/java/com/book2me/da/customer/` contains customer data-access classes and booking date rules.
- `src/main/java/com/book2me/` contains shared storage and the optional standalone `HotelServer`.
- A separate `domain` package has not been added. `JsonStore` still uses map-based rows internally, while customer DA methods convert key results to typed models.

There are no Jinja templates in the archive; the original pages are React components.

## API coverage

The Java API implements the Flask endpoints and their actual HTTP methods: authentication, assets and availability, bookings, payments, attendance, leave, feedback, support tickets, schedules, staff, and invoices. This includes the Flask `PATCH`, `PUT`, and `DELETE` routes as well as `GET` and `POST`. `PATCH /api/customer/{custID}` is also provided because the included React customer profile screen calls that endpoint, although it was only present in the archive's alternate Express server.

## Differences and limitations

- Flask used `database.json`; the Java version stores the same application entities in MySQL. The supplied SQL schema did not include all fields/entities present in the Flask JSON data, so `java_schema_additions.sql` is required after the unchanged original schema.
- The archived runtime `backend/database.json` was not copied into this project because it may contain account credentials and personal information. The Java app starts with the source's demonstration seed data instead.
- Login/profile persistence remains browser-side `localStorage`, matching the React app; the original Flask API did not create cookie-based or server-side sessions.
- Invoice downloads remain PDFs with the same invoice details, but Java-generated PDF bytes/layout are not identical to ReportLab output.
- The UI simulator and its test-only failure injection were intentionally removed. Normal attendance, booking, payment, and other application behavior remains.
- Flask's development debugger/reloader is not reproduced; the Java server runs as a regular HTTP server.
