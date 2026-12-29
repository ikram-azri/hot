package com.book2me;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.InputStream;
import java.math.BigDecimal;
import java.sql.*;
import java.time.*;
import java.util.*;

/** JDBC access to the existing UiTM hotel tables and the documented additions tables. */
public final class JsonStore {
    public static final ObjectMapper JSON = new ObjectMapper();
    private static final Set<String> OPTIONAL_COMPAT_COLUMNS = new HashSet<>(Arrays.asList(
            "checkOutDate", "totalPrice", "startShift", "endShift", "totalHours",
            "leaveStart", "leaveEnd", "attachment", "selfie"));
    private static final Map<String, Spec> SPECS = new HashMap<>();
    static {
        spec("logins", "logins", "userID", "userID userName userPassword userRole");
        spec("customers", "customers", "custID", "custID custName custPhone custEmail userID");
        spec("admins", "admins", "adminID", "adminID adminName adminEmail userID");
        spec("staff", "contract_staff", "staffID", "staffID staffName staffPosition userID");
        spec("rooms", "rooms", "roomID", "roomID numGuest type");
        spec("halls", "halls", "hallID", "hallID capacity name");
        spec("bookings", "bookings", "bookID", "bookID bookDate checkOutDate checkInTime checkOutTime bookStatus cancellationReason bookType rate totalPrice custID itemId itemName createdAt");
        spec("payments", "payments", "paymentID", "paymentID bookID paymentDate paymentStatus paymentMethod cancellationDate refundDate refundAmount");
        spec("invoices", "invoices", "invoiceID", "invoiceID bookID invoiceDate description paymentMethod");
        spec("feedbacks", "feedbacks", "feedbackID", "feedbackID custID custName feedbackDate feedbackReview bookID");
        spec("schedules", "schedules", "scheduleID", "scheduleID shiftTime shiftType staffID staffName date startShift endShift totalHours");
        spec("leaves", "leaves", "leaveID", "leaveID leaveDuration leaveType leaveStatus leaveReason leaveDate leaveStart leaveEnd staffID staffName attachment");
        spec("attendance", "attendance", "attendanceID", "attendanceID checkInTime checkInOut attendDate attendStatus absentReason staffID staffName selfie");
        spec("tickets", "tickets", "ticketID", "ticketID custID guestName guestEmail subject message status createdAt");
    }

    private static void spec(String collection, String table, String id, String columns) {
        SPECS.put(collection, new Spec(table, id, Arrays.asList(columns.split(" "))));
    }

    private final Properties config = new Properties();
    private String jdbcUrl;

    public void initialize() {
        try (InputStream in = JsonStore.class.getClassLoader().getResourceAsStream("application.properties")) {
            if (in == null) throw new IllegalStateException("Missing classpath application.properties");
            Properties loaded = new Properties();
            loaded.load(in);
            initialize(loaded);
        } catch (Exception e) {
            throw new IllegalStateException("Cannot connect to MySQL: " + e.getMessage(), e);
        }
    }

    public void initialize(Properties settings) {
        try {
            config.putAll(settings);
            jdbcUrl = "jdbc:mysql://" + required("db.host") + ":" + required("db.port") + "/"
                    + required("db.name") + "?useUnicode=true&characterEncoding=utf8&serverTimezone=UTC"
                    + "&allowPublicKeyRetrieval=" + publicKeyRetrievalSetting();
            Class.forName("com.mysql.cj.jdbc.Driver");
            try (Connection c = connection(); Statement s = c.createStatement()) { s.execute("SELECT 1"); }
            ensureRefundSchema();
            ensureBookingOutcomeSchema();
            seedInitialData();
        } catch (Exception e) {
            throw new IllegalStateException("Cannot connect to MySQL: " + e.getMessage(), e);
        }
    }

    private void ensureRefundSchema() throws SQLException {
        try (Connection c = connection()) {
            String paymentStatusType = null;
            try (PreparedStatement p = c.prepareStatement(
                    "SELECT `COLUMN_TYPE` FROM `information_schema`.`COLUMNS` " +
                            "WHERE `TABLE_SCHEMA`=DATABASE() AND `TABLE_NAME`='payments' AND `COLUMN_NAME`='paymentStatus'");
                 ResultSet rs = p.executeQuery()) {
                if (rs.next()) paymentStatusType = rs.getString(1);
            }
            if (paymentStatusType == null) throw new SQLException("The payments.paymentStatus column is missing");
            String normalizedType = paymentStatusType.toLowerCase(Locale.ROOT);
            if (!normalizedType.contains("'refunded'") || !normalizedType.contains("'forfeited'")) {
                try (Statement s = c.createStatement()) {
                    s.executeUpdate("ALTER TABLE `payments` MODIFY COLUMN `paymentStatus` " +
                            "ENUM('pending','verified','rejected','refunded','forfeited') NOT NULL DEFAULT 'pending'");
                }
            }
            ensurePaymentColumn(c, "cancellationDate", "DATE NULL");
            ensurePaymentColumn(c, "refundDate", "DATE NULL");
            ensurePaymentColumn(c, "refundAmount", "DECIMAL(10,2) NULL");
        }
    }

    private void ensureBookingOutcomeSchema() throws SQLException {
        try (Connection c = connection()) {
            try (PreparedStatement p = c.prepareStatement(
                    "SELECT 1 FROM `information_schema`.`COLUMNS` " +
                            "WHERE `TABLE_SCHEMA`=DATABASE() AND `TABLE_NAME`='bookings' AND `COLUMN_NAME`='cancellationReason'");
                 ResultSet rs = p.executeQuery()) {
                if (rs.next()) return;
            }
            try (Statement s = c.createStatement()) {
                s.executeUpdate("ALTER TABLE `bookings` ADD COLUMN `cancellationReason` VARCHAR(24) NULL");
            }
        }
    }

    private void ensurePaymentColumn(Connection c, String column, String definition) throws SQLException {
        try (PreparedStatement p = c.prepareStatement(
                "SELECT 1 FROM `information_schema`.`COLUMNS` " +
                        "WHERE `TABLE_SCHEMA`=DATABASE() AND `TABLE_NAME`='payments' AND `COLUMN_NAME`=?")) {
            p.setString(1, column);
            try (ResultSet rs = p.executeQuery()) {
                if (rs.next()) return;
            }
        }
        try (Statement s = c.createStatement()) {
            s.executeUpdate("ALTER TABLE `payments` ADD COLUMN `" + column + "` " + definition);
        }
    }

    private String required(String key) {
        String value = config.getProperty(key);
        if (value == null || value.trim().isEmpty()) throw new IllegalStateException("Missing property " + key);
        return value.trim();
    }

    private String publicKeyRetrievalSetting() {
        String value = config.getProperty("db.allowPublicKeyRetrieval", "false").trim();
        if (!"true".equalsIgnoreCase(value) && !"false".equalsIgnoreCase(value)) {
            throw new IllegalStateException("db.allowPublicKeyRetrieval must be true or false");
        }
        return value;
    }

    private Connection connection() throws SQLException {
        return DriverManager.getConnection(jdbcUrl, required("db.username"), config.getProperty("db.password", ""));
    }

    private void seedInitialData() {
        seedIfEmpty("logins", "userID", Arrays.asList(
                map("userID", "U001", "userName", "admin", "userPassword", "demo-only-password", "userRole", "admin"),
                map("userID", "U002", "userName", "staff1", "userPassword", "demo-only-password", "userRole", "staff"),
                map("userID", "U003", "userName", "staff2", "userPassword", "demo-only-password", "userRole", "staff"),
                map("userID", "U004", "userName", "customer1", "userPassword", "demo-only-password", "userRole", "customer"),
                map("userID", "U005", "userName", "customer2", "userPassword", "demo-only-password", "userRole", "customer")));
        if (has("logins", "userID", "U001")) seedIfEmpty("admins", "adminID", Collections.singletonList(
                map("adminID", "A001", "adminName", "Demo Administrator", "adminEmail", "admin@example.com", "userID", "U001")));
        if (has("logins", "userID", "U002") && has("logins", "userID", "U003"))
            seedIfEmpty("staff", "staffID", Arrays.asList(
                    map("staffID", "S001", "staffName", "Demo Staff One", "staffPosition", "Front Desk Representative", "userID", "U002"),
                    map("staffID", "S002", "staffName", "Demo Staff Two", "staffPosition", "Event Coordinator Officer", "userID", "U003")));
        if (has("logins", "userID", "U004") && has("logins", "userID", "U005"))
            seedIfEmpty("customers", "custID", Arrays.asList(
                    map("custID", "C001", "custName", "Demo Customer One", "custPhone", "+1-202-555-0101", "custEmail", "customer1@example.com", "userID", "U004"),
                    map("custID", "C002", "custName", "Demo Customer Two", "custPhone", "+1-202-555-0102", "custEmail", "customer2@example.com", "userID", "U005")));

        seedIfEmpty("rooms", "roomID", roomInventory());
        seedIfEmpty("halls", "hallID", Arrays.asList(
                map("hallID", "H01", "capacity", 300, "name", "Dewan Sri Impian"),
                map("hallID", "H02", "capacity", 40, "name", "Dewan Puspa Sari"),
                map("hallID", "H03", "capacity", 40, "name", "Dewan Cempaka Sari"),
                map("hallID", "H04", "capacity", 30, "name", "Meranti Grill")));

        if (has("customers", "custID", "C001") && has("customers", "custID", "C002"))
            seedIfEmpty("bookings", "bookID", Arrays.asList(
                    map("bookID", "B001", "bookDate", "2026-06-15", "checkInTime", "14:00", "checkOutTime", "12:00",
                            "bookStatus", "verified", "bookType", "room", "rate", 80, "custID", "C001", "itemId", "101",
                            "itemName", "Super Real Twins (Room 101)", "createdAt", "2026-06-15T14:00:00"),
                    map("bookID", "B003", "bookDate", "2026-06-18", "checkInTime", "14:00", "checkOutTime", "12:00",
                            "bookStatus", "paid", "bookType", "room", "rate", 80, "custID", "C002", "itemId", "102",
                            "itemName", "Super Real Twins (Room 102)", "createdAt", "2026-06-18T14:00:00")));

        if (has("bookings", "bookID", "B001") && has("bookings", "bookID", "B003"))
            seedIfEmpty("payments", "paymentID", Arrays.asList(
                    map("paymentID", "P001", "bookID", "B001", "paymentDate", "2026-06-15", "paymentStatus", "verified", "paymentMethod", "UiTM Pay (Direct Debit)"),
                    map("paymentID", "P002", "bookID", "B003", "paymentDate", "2026-06-18", "paymentStatus", "pending", "paymentMethod", "Credit Card (Visa)")));
        if (has("bookings", "bookID", "B001"))
            seedIfEmpty("invoices", "invoiceID", Collections.singletonList(
                    map("invoiceID", "INV001", "bookID", "B001", "invoiceDate", "2026-06-15",
                            "description", "Invoice for Super Real Twins (Room 101)", "paymentMethod", "UiTM Pay (Direct Debit)")));
        if (has("customers", "custID", "C001") && has("customers", "custID", "C002")
                && has("bookings", "bookID", "B001") && has("bookings", "bookID", "B003"))
            seedIfEmpty("feedbacks", "feedbackID", Arrays.asList(
                    map("feedbackID", "F001", "custID", "C001", "custName", "Demo Customer One", "feedbackDate", "2026-06-16",
                            "feedbackReview", "Extremely clean deluxe room and fantastic receptionist staff. Recommending this for all UiTM conference guests!", "bookID", "B001"),
                    map("feedbackID", "F002", "custID", "C002", "custName", "Demo Customer Two", "feedbackDate", "2026-06-19",
                            "feedbackReview", "The booking process was seamless, but room 102 could use a slightly faster WiFi speed. Overall great hospitality.", "bookID", "B003")));

        if (has("staff", "staffID", "S001") && has("staff", "staffID", "S002")) {
            seedIfEmpty("schedules", "scheduleID", Arrays.asList(
                    map("scheduleID", "SCH001", "shiftTime", "08:00 - 16:00", "shiftType", "Morning Shift", "staffID", "S001", "staffName", "Demo Staff One", "date", "2026-06-22"),
                    map("scheduleID", "SCH002", "shiftTime", "16:00 - 00:00", "shiftType", "Evening Shift", "staffID", "S001", "staffName", "Demo Staff One", "date", "2026-06-23"),
                    map("scheduleID", "SCH003", "shiftTime", "08:00 - 16:00", "shiftType", "Morning Shift", "staffID", "S002", "staffName", "Demo Staff Two", "date", "2026-06-22")));
            seedIfEmpty("leaves", "leaveID", Arrays.asList(
                    map("leaveID", "L001", "leaveDuration", 2, "leaveType", "Medical Leave", "leaveStatus", "approved",
                            "leaveReason", "Severe dental surgery recovery.", "leaveDate", "2026-06-10", "staffID", "S001", "staffName", "Demo Staff One"),
                    map("leaveID", "L002", "leaveDuration", 3, "leaveType", "Annual Leave", "leaveStatus", "pending",
                            "leaveReason", "Attending sister's graduation ceremony.", "leaveDate", "2026-06-28", "staffID", "S002", "staffName", "Demo Staff Two")));
            seedIfEmpty("attendance", "attendanceID", Arrays.asList(
                    map("attendanceID", "A001", "checkInTime", "07:54", "checkInOut", "16:05", "attendDate", "2026-06-21",
                            "attendStatus", "present", "absentReason", null, "staffID", "S001", "staffName", "Demo Staff One"),
                    map("attendanceID", "A002", "checkInTime", "07:58", "checkInOut", "16:02", "attendDate", "2026-06-21",
                            "attendStatus", "present", "absentReason", null, "staffID", "S002", "staffName", "Demo Staff Two"),
                    map("attendanceID", "A003", "checkInTime", "", "checkInOut", "", "attendDate", "2026-06-20",
                            "attendStatus", "absent", "absentReason", "Sick leave (MC provided)", "staffID", "S001", "staffName", "Demo Staff One")));
        }

        if (has("customers", "custID", "C001"))
            seedIfEmpty("tickets", "ticketID", Arrays.asList(
                    map("ticketID", "T001", "custID", "C001", "guestName", "Demo Customer One", "guestEmail", "customer1@example.com",
                            "subject", "WiFi access issue in Room 101",
                            "message", "Could we get the secondary WiFi password for the education block? The default one doesn't seem to connect.",
                            "status", "pending", "createdAt", "2026-06-21"),
                    map("ticketID", "T002", "custID", "GUEST", "guestName", "Demo Guest Two", "guestEmail", "guest2@example.com",
                            "subject", "Inquiry on corporate package pricing",
                            "message", "Hello, looking to book Dewan Sri Impian for a corporate symposium with catering of 150 pax next month. Does the pricing include basic projector setups and audio system staff? Thanks.",
                            "status", "resolved", "createdAt", "2026-06-22")));
    }

    private void seedIfEmpty(String collection, String idKey, List<Map<String, Object>> rows) {
        if (!all(collection).isEmpty()) return;
        for (Map<String, Object> row : rows) add(collection, row, idKey);
    }

    private boolean has(String collection, String idKey, String id) {
        return find(collection, idKey, id) != null;
    }

    public List<Map<String, Object>> all(String collection) {
        Spec spec = specFor(collection);
        List<Map<String, Object>> rows = new ArrayList<>();
        try (Connection c = connection(); Statement s = c.createStatement();
             ResultSet rs = s.executeQuery("SELECT " + spec.selectColumns() + " FROM `" + spec.table + "`")) {
            while (rs.next()) {
                Map<String, Object> row = new LinkedHashMap<>();
                for (String column : spec.columns) {
                    if ("invoiveID".equals(column)) continue;
                    Object value = rs.getObject(column);
                    if (value instanceof java.sql.Date) value = value.toString();
                    else if (value instanceof java.sql.Time) value = trimTime(value.toString());
                    else if (value instanceof Timestamp) value = ((Timestamp) value).toLocalDateTime().toString();
                    else if (value instanceof LocalDateTime) value = value.toString();
                    if (value == null && OPTIONAL_COMPAT_COLUMNS.contains(column)) continue;
                    row.put(column, value);
                }
                if ("invoices".equals(collection)) row.put("invoiveID", row.get("invoiceID"));
                if ("bookings".equals(collection)) {
                    row.put("CheckInTime", row.get("checkInTime"));
                    row.put("CheckOutTime", row.get("checkOutTime"));
                }
                rows.add(row);
            }
        } catch (Exception e) { throw new IllegalStateException(e.getMessage(), e); }
        if ("bookings".equals(collection)) {
            long cutoff = System.currentTimeMillis() - 300_000L;
            Iterator<Map<String, Object>> it = rows.iterator();
            while (it.hasNext()) {
                Map<String, Object> row = it.next();
                if (!"pending_payment".equals(row.get("bookStatus")) || row.get("createdAt") == null) continue;
                LocalDateTime created;
                try {
                    created = LocalDateTime.parse(String.valueOf(row.get("createdAt")));
                } catch (DateTimeException ignored) {
                    // Flask leaves records with malformed timestamps untouched.
                    continue;
                }
                if (created.atZone(ZoneId.systemDefault()).toInstant().toEpochMilli() < cutoff) {
                    row.put("bookStatus", "cancelled");
                    row.put("cancellationReason", "timeout");
                    save(collection, row, "bookID");
                }
            }
        }
        return rows;
    }

    public void add(String collection, Map<String, Object> row, String idKey) {
        Spec s = specFor(collection);
        List<String> columns = new ArrayList<>();
        for (String c : s.columns) if (!"invoiveID".equals(c)) columns.add(c);
        StringBuilder sql = new StringBuilder("INSERT INTO `").append(s.table).append("` (");
        for (int i = 0; i < columns.size(); i++) { if (i > 0) sql.append(','); sql.append('`').append(columns.get(i)).append('`'); }
        sql.append(") VALUES (");
        for (int i = 0; i < columns.size(); i++) { if (i > 0) sql.append(','); sql.append('?'); }
        sql.append(')');
        try (Connection c = connection(); PreparedStatement p = c.prepareStatement(sql.toString())) {
            for (int i = 0; i < columns.size(); i++)
                p.setObject(i + 1, dbValue(collection, columns.get(i), row.get(columns.get(i))));
            p.executeUpdate();
        } catch (Exception e) { throw new IllegalStateException(e.getMessage(), e); }
    }

    public void save(String collection, Map<String, Object> row, String idKey) {
        Spec s = specFor(collection);
        List<String> columns = new ArrayList<>();
        for (String c : s.columns) if (!c.equals(s.id) && !"invoiveID".equals(c)) columns.add(c);
        StringBuilder sql = new StringBuilder("UPDATE `").append(s.table).append("` SET ");
        for (int i = 0; i < columns.size(); i++) { if (i > 0) sql.append(','); sql.append('`').append(columns.get(i)).append("`=?"); }
        sql.append(" WHERE `").append(s.id).append("`=?");
        try (Connection c = connection(); PreparedStatement p = c.prepareStatement(sql.toString())) {
            int i = 1;
            for (String column : columns) p.setObject(i++, dbValue(collection, column, row.get(column)));
            p.setObject(i, row.get(s.id));
            p.executeUpdate();
        } catch (Exception e) { throw new IllegalStateException(e.getMessage(), e); }
    }

    public Map<String, Object> cancelCustomerBooking(String bookId, String customerId, LocalDateTime now) {
        try (Connection c = connection()) {
            c.setAutoCommit(false);
            try {
                String ownerId;
                String status;
                LocalDate checkInDate;
                LocalTime checkInTime;
                BigDecimal amount;
                try (PreparedStatement p = c.prepareStatement(
                        "SELECT `custID`,`bookStatus`,`bookDate`,`checkInTime`,`rate` FROM `bookings` WHERE `bookID`=? FOR UPDATE")) {
                    p.setString(1, bookId);
                    try (ResultSet rs = p.executeQuery()) {
                        if (!rs.next()) {
                            c.rollback();
                            return map("outcome", "not_found");
                        }
                        ownerId = rs.getString("custID");
                        status = rs.getString("bookStatus");
                        checkInDate = rs.getDate("bookDate").toLocalDate();
                        checkInTime = rs.getTime("checkInTime").toLocalTime();
                        amount = rs.getBigDecimal("rate");
                    }
                }
                if (!Objects.equals(ownerId, customerId)) {
                    c.rollback();
                    return map("outcome", "forbidden");
                }
                if ("cancelled".equals(status)) {
                    c.rollback();
                    return map("outcome", "already_cancelled");
                }

                LocalDateTime checkIn = LocalDateTime.of(checkInDate, checkInTime);
                if (!checkIn.isAfter(now)) {
                    c.rollback();
                    return map("outcome", "past");
                }
                boolean refundEligible = refundEligible(checkIn, now);
                List<String> capturedPayments = new ArrayList<>();
                try (PreparedStatement p = c.prepareStatement(
                        "SELECT `paymentID` FROM `payments` WHERE `bookID`=? AND `paymentStatus`='verified' FOR UPDATE")) {
                    p.setString(1, bookId);
                    try (ResultSet rs = p.executeQuery()) {
                        while (rs.next()) capturedPayments.add(rs.getString("paymentID"));
                    }
                }

                try (PreparedStatement p = c.prepareStatement(
                        "UPDATE `bookings` SET `bookStatus`='cancelled',`cancellationReason`='customer' WHERE `bookID`=? AND `custID`=?")) {
                    p.setString(1, bookId);
                    p.setString(2, customerId);
                    if (p.executeUpdate() != 1) throw new SQLException("Booking cancellation did not update exactly one row");
                }
                String paymentStatus = refundEligible ? "refunded" : "forfeited";
                LocalDate cancellationDate = now.toLocalDate();
                try (PreparedStatement p = c.prepareStatement(
                        "UPDATE `payments` SET `paymentStatus`=?,`cancellationDate`=?,`refundDate`=?,`refundAmount`=? WHERE `paymentID`=?")) {
                    for (int i = 0; i < capturedPayments.size(); i++) {
                        p.setString(1, paymentStatus);
                        p.setDate(2, java.sql.Date.valueOf(cancellationDate));
                        p.setDate(3, refundEligible ? java.sql.Date.valueOf(cancellationDate) : null);
                        p.setBigDecimal(4, refundEligible && i == 0 ? amount : BigDecimal.ZERO);
                        p.setString(5, capturedPayments.get(i));
                        p.addBatch();
                    }
                    p.executeBatch();
                }
                c.commit();
                BigDecimal refundAmount = refundEligible && !capturedPayments.isEmpty() ? amount : BigDecimal.ZERO;
                return map("outcome", "cancelled", "paymentCaptured", !capturedPayments.isEmpty(),
                        "refundRecorded", refundEligible && !capturedPayments.isEmpty(),
                        "refundAmount", refundAmount, "paymentStatus", capturedPayments.isEmpty() ? null : paymentStatus,
                        "cancellationDate", cancellationDate.toString());
            } catch (SQLException e) {
                rollback(c, e);
                throw new IllegalStateException("Could not cancel booking: " + e.getMessage(), e);
            } catch (RuntimeException e) {
                rollback(c, e);
                throw e;
            }
        } catch (SQLException e) {
            throw new IllegalStateException("Could not cancel booking: " + e.getMessage(), e);
        }
    }

    static boolean refundEligible(LocalDateTime checkIn, LocalDateTime now) {
        return !checkIn.isBefore(now.plusHours(24));
    }

    private static void rollback(Connection c, Throwable cause) {
        try {
            c.rollback();
        } catch (SQLException rollbackError) {
            cause.addSuppressed(rollbackError);
        }
    }

    public void delete(String collection, String id) {
        Spec s = specFor(collection);
        try (Connection c = connection(); PreparedStatement p = c.prepareStatement(
                "DELETE FROM `" + s.table + "` WHERE `" + s.id + "`=?")) {
            p.setString(1, id); p.executeUpdate();
        } catch (Exception e) { throw new IllegalStateException(e.getMessage(), e); }
    }

    public Map<String, Object> find(String collection, String idKey, String id) {
        for (Map<String, Object> row : all(collection))
            if (Objects.equals(String.valueOf(row.get(idKey)), id)) return row;
        return null;
    }

    private static Object dbValue(String collection, String column, Object value) {
        if (value == null) return null;
        String s = String.valueOf(value);
        if (column.equals("bookDate") || column.equals("checkOutDate") || column.equals("paymentDate")
                || column.equals("cancellationDate") || column.equals("refundDate")
                || column.equals("invoiceDate") || column.equals("feedbackDate") || column.equals("date")
                || column.equals("leaveDate") || column.equals("leaveStart") || column.equals("leaveEnd")
                || column.equals("attendDate")) {
            if (s.length() >= 10) return java.sql.Date.valueOf(s.substring(0, 10));
        }
        if ("bookings".equals(collection) && (column.equals("checkInTime") || column.equals("checkOutTime"))) {
            if (s.length() == 5) s += ":00";
            try { return Time.valueOf(s); } catch (Exception ignored) {}
        }
        if (column.equals("createdAt")) {
            if ("tickets".equals(collection) && s.length() == 10) return java.sql.Date.valueOf(s);
            try { return LocalDateTime.parse(s); } catch (Exception ignored) {}
        }
        return value;
    }

    private static String trimTime(String value) {
        return value != null && value.endsWith(":00") ? value.substring(0, value.length() - 3) : value;
    }

    private static Spec specFor(String name) {
        Spec s = SPECS.get(name);
        if (s == null) throw new IllegalArgumentException("Unknown entity collection: " + name);
        return s;
    }

    private static List<Map<String, Object>> roomInventory() {
        List<Map<String, Object>> rooms = new ArrayList<>();
        addRoomRange(rooms, 101, 127, 2, "Super Real Twins");
        addRoomRange(rooms, 201, 209, 2, "Super Real King");
        addRoomRange(rooms, 301, 302, 2, "Suite");
        addRoomRange(rooms, 401, 402, 4, "Family Room");
        return rooms;
    }

    private static void addRoomRange(List<Map<String, Object>> rooms, int firstId, int lastId, int guests, String type) {
        for (int id = firstId; id <= lastId; id++) {
            rooms.add(map("roomID", String.valueOf(id), "numGuest", guests, "type", type));
        }
    }

    public static String nextId(String prefix, List<Map<String, Object>> rows) {
        long highest = 0;
        for (Map<String, Object> row : rows) {
            for (Map.Entry<String, Object> entry : row.entrySet()) {
                if (!entry.getKey().toLowerCase(Locale.ROOT).endsWith("id")
                        || !(entry.getValue() instanceof String id)
                        || !id.startsWith(prefix)) continue;
                String suffix = id.substring(prefix.length());
                if (suffix.matches("\\d+")) highest = Math.max(highest, Long.parseLong(suffix));
            }
        }
        return prefix + String.format("%03d", highest + 1);
    }

    public static LinkedHashMap<String, Object> map(Object... pairs) {
        LinkedHashMap<String, Object> result = new LinkedHashMap<>();
        for (int i = 0; i + 1 < pairs.length; i += 2) result.put(String.valueOf(pairs[i]), pairs[i + 1]);
        return result;
    }

    private static final class Spec {
        final String table, id;
        final List<String> columns;
        Spec(String table, String id, List<String> columns) { this.table = table; this.id = id; this.columns = columns; }
        String selectColumns() {
            List<String> selected = new ArrayList<>();
            for (String column : columns) if (!"invoiveID".equals(column)) selected.add("`" + column + "`");
            return String.join(",", selected);
        }
    }
}
