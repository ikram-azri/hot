# Book2Me JSP Frontend

This is the Java 21 Maven WAR for the Book2Me portal. It uses JSP/JSTL for the page views, `PortalServlet` for the portal entry point, and `Book2MeServlet` for the API. Tomcat hosts both the UI and API; the built-in `HotelServer` is not needed for this deployment.

## Requirements

- Java 21
- Maven 3.9+
- Apache Tomcat 10.1
- MySQL 8.0+ (or compatible MariaDB) on the configured host and port

JSP requires a servlet container. Tomcat 10.1 is used because it supports Jakarta Servlet 6.0 and JSP 3.1 and is supported by both NetBeans and VS Code.

## Configure the database

The servlet reads database settings from `src/main/webapp/WEB-INF/book2me-db.properties`. Set `BOOK2ME_DB_PASSWORD` in the environment before starting Tomcat. You can also override the host, port, database, username, and local public-key setting with `BOOK2ME_DB_HOST`, `BOOK2ME_DB_PORT`, `BOOK2ME_DB_NAME`, `BOOK2ME_DB_USERNAME`, and `BOOK2ME_DB_ALLOW_PUBLIC_KEY_RETRIEVAL`. JVM properties named `db.host`, `db.port`, `db.name`, `db.username`, `db.password`, and `db.allowPublicKeyRetrieval` take precedence over environment variables.

`Book2MeStartupListener` initializes `JsonStore` when the web app starts. It applies the same schema updates and first-run seed data as the standalone backend, so the configured MySQL account needs the permissions described in the root README.

## Run in VS Code

1. Install Java 21, Maven, and the VS Code Extension Pack for Java.
2. Install Tomcat 10.1 and set `CATALINA_HOME` to its installation folder.
3. Start MySQL and set `BOOK2ME_DB_PASSWORD` in the environment used to start Tomcat.
4. Open this `jsp-frontend` folder in VS Code.
5. In the integrated terminal, run:

   ```powershell
   mvn clean package
   ```

6. Copy `target\book2me-jsp-frontend.war` to `%CATALINA_HOME%\webapps\` and start Tomcat with `%CATALINA_HOME%\bin\startup.bat`.
7. Open `http://localhost:8080/book2me-jsp-frontend/`. The API is served from the same app under `/api/*`.

## Run in NetBeans

1. Install Java 21, Maven, and Apache Tomcat 10.1.
2. In NetBeans, use **File > Open Project** and select this `jsp-frontend` folder.
3. Add Tomcat in **Tools > Servers** if it is not already configured.
4. Start MySQL and configure `BOOK2ME_DB_PASSWORD` in the environment used by Tomcat.
5. Right-click the project and choose **Run**. If the WAR is not deployed automatically, use **Clean and Build**, then deploy `target\book2me-jsp-frontend.war` to Tomcat.
6. Open `http://localhost:8080/book2me-jsp-frontend/`.

## React-to-JSP mapping

| Original React source | JSP frontend |
| --- | --- |
| `frontend/src/App.tsx` | `PortalServlet.java`, `WEB-INF/views/portal.jsp`, `assets/js/app.js` |
| `frontend/src/components/LandingPage.tsx` | `WEB-INF/views/landing.jsp`, `assets/js/app.js` |
| `frontend/src/components/AuthScreen.tsx` | `WEB-INF/views/auth.jsp`, `assets/js/app.js` |
| `frontend/src/components/CustomerDashboard.tsx` | `WEB-INF/views/customer.jsp`, `assets/js/app.js` |
| `frontend/src/components/StaffDashboard.tsx` | `WEB-INF/views/staff.jsp`, `assets/js/app.js` |
| `frontend/src/components/AdminDashboard.tsx` | `WEB-INF/views/admin.jsp`, `assets/js/app.js` |
| `frontend/src/components/CustomDatePicker.tsx` | Date-picker markup in the JSP views and date-picker behavior in `assets/js/app.js` |
| `frontend/src/index.css` and `frontend/dist/assets/index-C0vwQ1K9.css` | `assets/css/portal.css` (compiled CSS copied unchanged) |
| `frontend/src/assets/Logo.png` and `frontend/src/assets/roomhalls/*` | `assets/images/` and `assets/roomhalls/` |
| Existing `/api/*` calls | `servlet/Book2MeServlet.java`, `controller/ApiHandler.java`, feature controllers, and the shared `JsonStore` |

`index.jsp` forwards the root URL to `PortalServlet`. The portal JSP includes all five screen views; the browser controller switches screens without changing the displayed URL, matching the original app's single-page navigation model. `Book2MeServlet` handles browser API requests in Tomcat and delegates route matching to feature controllers, which call the existing DA classes through `ApiHandler`.

The feature controllers are `AuthenticationController`, `AssetController`, `BookingController`, `PaymentController`, `AttendanceController`, `LeaveController`, `FeedbackController`, `TicketController`, `ScheduleController`, `StaffController`, `CustomerController`, and `InvoiceController`. They are in the `com.book2me.controller` package in the backend source tree. Typed record models are in `com.book2me.model`; the customer DA layer maps its booking, payment, invoice, customer, room, hall, and feedback results to those models.

## Known differences

- React hooks and component state have been translated to DOM event handling in `assets/js/app.js`. The same screens, forms, and API routes are retained, but React's render lifecycle is not present.
- React `motion` transitions and some Lucide icon components are represented by static markup in the Java-rendered view templates; those details are not guaranteed to be pixel-identical.
- A live browser comparison against every React state and form was not completed as part of this source conversion. Confirm the React and JSP views side by side before treating the result as pixel-perfect.
- MySQL must be reachable when Tomcat deploys the application because the startup listener initializes the shared database store at deployment time.

