package com.book2me.controller;

import com.book2me.JsonStore;
import com.book2me.model.ModelRecord;
import com.book2me.da.customer.BookingDateRules;
import com.book2me.da.customer.CustomerAvailabilityDA;
import com.book2me.da.customer.CustomerBookingsDA;
import com.book2me.da.customer.CustomerFeedbackDA;
import com.book2me.da.customer.CustomerPaymentsDA;
import com.book2me.da.customer.CustomerProfileDA;
import com.fasterxml.jackson.core.type.TypeReference;
import com.sun.net.httpserver.*;
import java.io.*;
import java.net.URLDecoder;
import java.nio.file.Path;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.regex.*;

public final class ApiHandler implements HttpHandler {
    private static final TypeReference<LinkedHashMap<String, Object>> MAP_TYPE =
            new TypeReference<LinkedHashMap<String, Object>>() {};
    final JsonStore db;
    final CustomerAvailabilityDA customerAvailabilityDA;
    final CustomerBookingsDA customerBookingsDA;
    final CustomerPaymentsDA customerPaymentsDA;
    final CustomerProfileDA customerProfileDA;
    final CustomerFeedbackDA customerFeedbackDA;
    private final List<ApiController> controllers;

    public ApiHandler(JsonStore db) {
        this.db = db;
        this.customerAvailabilityDA = new CustomerAvailabilityDA(db);
        this.customerBookingsDA = new CustomerBookingsDA(db);
        this.customerPaymentsDA = new CustomerPaymentsDA(db);
        this.customerProfileDA = new CustomerProfileDA(db);
        this.customerFeedbackDA = new CustomerFeedbackDA(db);
        this.controllers = Arrays.asList(
                new AuthenticationController(this), new AssetController(this), new BookingController(this),
                new PaymentController(this), new AttendanceController(this), new LeaveController(this),
                new FeedbackController(this), new TicketController(this), new ScheduleController(this),
                new StaffController(this), new CustomerController(this), new InvoiceController(this));
    }

    @Override public void handle(HttpExchange exchange) throws IOException {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type, Authorization");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
        if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(204, -1);
            return;
        }
        try {
            String path = URLDecoder.decode(exchange.getRequestURI().getPath(), StandardCharsets.UTF_8.name());
            if (!path.startsWith("/api/")) {
                serveStatic(exchange, path);
                return;
            }
            Object body = readBody(exchange);
            Map<String, Object> input = body instanceof Map ? cast(body) : new LinkedHashMap<>();
            Object result = route(exchange, path, input);
            if (result == null) return;
            sendJson(exchange, (Integer) ((Object[]) result)[0], ((Object[]) result)[1]);
        } catch (HttpError e) {
            sendJson(exchange, e.status, JsonStore.map("error", e.getMessage()));
        } catch (Exception e) {
            sendJson(exchange, 500, JsonStore.map("error", e.getMessage() == null ? "Internal Server Error" : e.getMessage()));
        }
    }

    public Object route(HttpExchange x, String path, Map<String, Object> in) throws Exception {
        String method = x.getRequestMethod().toUpperCase(Locale.ROOT);
        String[] parts = path.split("/");
        for (ApiController controller : controllers) {
            Object result = controller.handle(path, method, parts, x, in);
            if (result != null) return result;
        }
        throw new HttpError(404, "Not Found");
    }

    Object register(Map<String, Object> in) {
        String username = text(in, "userName"), password = text(in, "userPassword");
        String name = text(in, "custName"), phone = text(in, "custPhone"), email = text(in, "custEmail");
        if (blank(username) || blank(password) || blank(name) || blank(phone) || blank(email))
            throw new HttpError(400, "Incomplete Information");
        List<Map<String, Object>> logins = db.all("logins"), customers = db.all("customers");
        for (Map<String, Object> l : logins) if (eqIgnoreCase(l.get("userName"), username))
            throw new HttpError(400, "Username already registered");
        for (Map<String, Object> c : customers) if (eqIgnoreCase(c.get("custEmail"), email))
            throw new HttpError(400, "Email Already Registered");
        Map<String, Object> login = JsonStore.map("userID", next("U", logins), "userName", username,
                "userPassword", password, "userRole", "customer");
        Map<String, Object> customer = JsonStore.map("custID", next("C", customers), "custName", name,
                "custPhone", phone, "custEmail", email, "userID", login.get("userID"));
        db.add("logins", login, "userID"); db.add("customers", customer, "custID");
        return created(JsonStore.map("message", "Registration successful!", "user",
                JsonStore.map("userID", login.get("userID"), "userName", username, "userRole", "customer"), "profile", customer));
    }

    Object login(Map<String, Object> in) {
        String username = text(in, "userName"), password = text(in, "userPassword");
        if (blank(username) || blank(password)) throw new HttpError(400, "Incomplete Information");
        Map<String, Object> found = null;
        for (Map<String, Object> l : db.all("logins"))
            if (eqIgnoreCase(l.get("userName"), username) && Objects.equals(l.get("userPassword"), password)) { found = l; break; }
        if (found == null) throw new HttpError(401, "Invalid Credentials");
        String role = text(found, "userRole"), userId = text(found, "userID");
        String collection = "customer".equals(role) ? "customers" : ("staff".equals(role) ? "staff" : "admins");
        String key = "customer".equals(role) ? "custID" : ("staff".equals(role) ? "staffID" : "adminID");
        Map<String, Object> profile = null;
        for (Map<String, Object> candidate : db.all(collection))
            if (Objects.equals(candidate.get("userID"), userId)) { profile = candidate; break; }
        return ok(JsonStore.map("message", "Login successful",
                "user", JsonStore.map("userID", userId, "userName", found.get("userName"), "userRole", role), "profile", profile));
    }

    Object availability(HttpExchange x) {
        Map<String, String> q = query(x);
        String type = q.get("type"), start = q.get("date"), end = q.get("checkOutDate");
        if (blank(type) || blank(start)) throw new HttpError(400, "Type (room/hall) and Date are required");
        return ok(JsonStore.map("available", customerAvailabilityDA.search(type, start, end)));
    }

    Object createBooking(Map<String, Object> in) {
        String cust = text(in, "custID"), date = text(in, "bookDate"), out = text(in, "checkOutDate");
        String inTime = text(in, "checkInTime"), outTime = text(in, "checkOutTime");
        String type = text(in, "bookType"), item = text(in, "itemId"), itemName = text(in, "itemName");
        Object rate = in.get("rate");
        if (blank(cust) || blank(date) || blank(inTime) || blank(outTime) || blank(type) || blank(item)
                || rate == null || blank(itemName) || number(rate) == 0)
            throw new HttpError(400, "Missing booking parameters");
        if (blank(out)) out = BookingDateRules.defaultEnd(date, "room".equals(type));
        if (customerBookingsDA.conflicts(type, item, date, out))
            throw new HttpError(400, "This item is already booked during your selected duration");
        double amount = number(rate);
        Map<String, Object> b = JsonStore.map("bookID", customerBookingsDA.nextBookingId(), "bookDate", date,
                "checkOutDate", out, "checkInTime", inTime, "checkOutTime", outTime,
                "CheckInTime", inTime, "CheckOutTime", outTime, "bookStatus", "pending_payment",
                "bookType", type, "rate", amount, "totalPrice", amount, "custID", cust,
                "itemId", item, "itemName", itemName, "createdAt", LocalDateTime.now().toString());
        customerBookingsDA.add(b);
        return created(JsonStore.map("message", "Booking completed successfully!", "booking", b));
    }

    Object customerBookings(String cust) {
        return ok(modelRows(customerBookingsDA.findForCustomer(cust)));
    }

    List<Map<String, Object>> joinBookings() {
        List<Map<String, Object>> customers = db.all("customers"), result = new ArrayList<>();
        Map<String, Map<String, Object>> index = index(customers, "custID");
        for (Map<String, Object> b : db.all("bookings")) {
            Map<String, Object> c = index.get(text(b, "custID")), copy = copy(b);
            copy.put("customerName", c == null ? "Anonymous Room Guest" : c.get("custName"));
            copy.put("customerEmail", c == null ? "" : c.get("custEmail"));
            copy.put("customerPhone", c == null ? "" : c.get("custPhone")); result.add(copy);
        }
        return withBookingDisplayStatuses(result);
    }

    List<Map<String, Object>> withBookingDisplayStatuses(List<Map<String, Object>> bookings) {
        return customerBookingsDA.withDisplayStatuses(bookings);
    }

    public static String bookingDisplayStatus(Map<String, Object> booking, List<String> paymentStatuses, LocalDate today) {
        return CustomerBookingsDA.displayStatus(booking, paymentStatuses, today);
    }

    Object bookingStatus(String id, Map<String, Object> in) {
        String status = text(in, "status");
        if (blank(status)) throw new HttpError(400, "Status is required");
        Map<String, Object> b = db.find("bookings", "bookID", id);
        if (b == null) throw new HttpError(404, "Booking not found");
        String end = text(b, "checkOutDate"); if (blank(end)) end = text(b, "bookDate");
        if ("cancelled".equals(status) && end.compareTo(LocalDate.now().toString()) < 0)
            throw new HttpError(400, "Cannot cancel a past booking");
        b.put("bookStatus", status);
        if ("cancelled".equals(status)) {
            String reason = text(in, "cancellationReason");
            if (blank(reason)) reason = "admin";
            if (!Arrays.asList("admin", "timeout").contains(reason))
                throw new HttpError(400, "Cancellation reason must be admin or timeout");
            b.put("cancellationReason", reason);
        } else {
            b.put("cancellationReason", null);
        }
        db.save("bookings", b, "bookID");
        return message("Booking status updated");
    }

    Object cancelCustomerBooking(String id, Map<String, Object> in) {
        String customerId = text(in, "custID");
        if (blank(customerId)) throw new HttpError(400, "Customer ID is required");
        Map<String, Object> result = customerBookingsDA.cancel(id, customerId,
                LocalDateTime.now(ZoneId.of("Asia/Kuala_Lumpur")));
        String outcome = text(result, "outcome");
        if ("not_found".equals(outcome)) throw new HttpError(404, "Booking not found");
        if ("forbidden".equals(outcome)) throw new HttpError(403, "This booking does not belong to your account");
        if ("already_cancelled".equals(outcome)) throw new HttpError(409, "This booking has already been cancelled");
        if ("past".equals(outcome)) throw new HttpError(400, "Cannot cancel a booking after its check-in time");
        result.put("message", "Booking cancelled");
        return ok(result);
    }

    Object bookingDate(String id, Map<String, Object> in) {
        String start = text(in, "bookDate"), end = text(in, "checkOutDate");
        if (blank(start) || blank(end)) throw new HttpError(400, "Both bookDate and checkOutDate are required");
        Map<String, Object> b = db.find("bookings", "bookID", id);
        if (b == null) throw new HttpError(404, "Booking not found");
        if ("cancelled".equals(b.get("bookStatus")))
            throw new HttpError(409, "Cannot modify a cancelled booking");
        String oldEnd = text(b, "checkOutDate"); if (blank(oldEnd)) oldEnd = text(b, "bookDate");
        if (oldEnd.compareTo(LocalDate.now().toString()) < 0) throw new HttpError(400, "Cannot modify dates of a past booking");
        String type = text(b, "bookType");
        if ("room".equals(type) && end.compareTo(start) <= 0) throw new HttpError(400, "Room check-out date must be after the check-in date");
        if ("hall".equals(type) && !end.equals(start)) throw new HttpError(400, "Hall bookings must have the same start and end date");
        for (Map<String, Object> other : db.all("bookings")) {
            if (Objects.equals(other.get("bookID"), id) || !Objects.equals(other.get("bookType"), type)
                    || !Objects.equals(other.get("itemId"), b.get("itemId")) || "cancelled".equals(other.get("bookStatus"))) continue;
            String os = text(other, "bookDate"), oe = text(other, "checkOutDate");
            if (blank(oe)) oe = BookingDateRules.defaultEnd(os, "room".equals(type));
            if (BookingDateRules.overlaps(type, start, end, os, oe))
                throw new HttpError(400, "The selected dates conflict with another booking for this asset");
        }
        b.put("bookDate", start); b.put("checkOutDate", end); db.save("bookings", b, "bookID");
        return message("Booking dates updated successfully");
    }

    Object createPayment(Map<String, Object> in) {
        String bookId = text(in, "bookID"), method = text(in, "paymentMethod");
        if (blank(bookId) || blank(method)) throw new HttpError(400, "Booking ID and payment method are required");
        CustomerPaymentsDA.PaymentCreation result = customerPaymentsDA.create(bookId, method);
        if (result.status() == CustomerPaymentsDA.PaymentCreation.Status.BOOKING_NOT_FOUND)
            throw new HttpError(404, "Booking not found");
        if (result.status() == CustomerPaymentsDA.PaymentCreation.Status.NOT_AWAITING_PAYMENT)
            throw new HttpError(409, "This booking is not awaiting payment");
        if (result.status() == CustomerPaymentsDA.PaymentCreation.Status.ALREADY_IN_PROGRESS)
            throw new HttpError(400, "A valid payment record is already in progress for this booking");
        return created(JsonStore.map("message", "Payment completed and transaction auto-verified successfully!",
                "payment", result.payment().toMap()));
    }

    Object customerPayments(String cust) {
        return ok(modelRows(customerPaymentsDA.findForCustomer(cust)));
    }

    List<Map<String, Object>> allPayments() {
        Map<String, Map<String, Object>> bookings = index(db.all("bookings"), "bookID");
        Map<String, Map<String, Object>> customers = index(db.all("customers"), "custID");
        List<Map<String, Object>> result = new ArrayList<>();
        for (Map<String, Object> p : db.all("payments")) {
            Map<String, Object> b = bookings.get(text(p, "bookID"));
            Map<String, Object> c = b == null ? null : customers.get(text(b, "custID"));
            Map<String, Object> out = copy(p);
            out.put("custName", c == null ? "Anonymous Room Guest" : c.get("custName"));
            out.put("bookingDate", b == null ? "N/A" : b.get("bookDate"));
            out.put("itemName", b == null ? "N/A" : b.get("itemName"));
            out.put("rate", b == null ? 0.0 : b.get("rate")); result.add(out);
        }
        return reversed(result);
    }

    Object verifyPayment(String id, Map<String, Object> in) {
        String status = text(in, "status");
        if (!Arrays.asList("verified", "rejected").contains(status)) throw new HttpError(400, "Status must be verified or rejected");
        Map<String, Object> p = db.find("payments", "paymentID", id);
        if (p == null) throw new HttpError(404, "Payment record not found");
        if (Arrays.asList("refunded", "forfeited").contains(p.get("paymentStatus")))
            throw new HttpError(409, "A cancelled booking payment cannot be changed");
        Map<String, Object> b = db.find("bookings", "bookID", text(p, "bookID"));
        if (b != null && "cancelled".equals(b.get("bookStatus")))
            throw new HttpError(409, "A cancelled booking payment cannot be changed");
        p.put("paymentStatus", status); db.save("payments", p, "paymentID");
        if (b != null) { b.put("bookStatus", "verified".equals(status) ? "verified" : "pending_payment"); db.save("bookings", b, "bookID"); }
        return message("Payment decision evaluated: " + status);
    }

    Object clock(Map<String, Object> in) {
        String staff = text(in, "staffID"), action = text(in, "action"), date = text(in, "currentDate"), time = text(in, "time");
        Object selfie = in.get("selfie");
        if (blank(staff) || blank(action) || blank(date) || blank(time)) throw new HttpError(400, "Incomplete Information");
        if ("in".equals(action) && (selfie == null || "".equals(selfie))) throw new HttpError(400, "[E3: Error \"Failed to upload the photo.\"] Capturing a live selfie is mandatory to clock in.");
        List<Map<String, Object>> attendance = db.all("attendance"); Map<String, Object> today = null;
        for (Map<String, Object> a : attendance) if (Objects.equals(a.get("staffID"), staff) && Objects.equals(a.get("attendDate"), date)) { today = a; break; }
        Map<String, Object> sm = db.find("staff", "staffID", staff); String name = sm == null ? "Unknown Staff" : text(sm, "staffName");
        if ("in".equals(action)) {
            if (today != null) throw new HttpError(400, "You are already clocked in for today!");
            int scheduled = -1;
            for (Map<String, Object> s : db.all("schedules")) if (Objects.equals(s.get("staffID"), staff) && Objects.equals(s.get("date"), date)) {
                try { scheduled = minutes(text(s, "startShift")); } catch (Exception ignored) {} break;
            }
            boolean late = false;
            try { late = minutes(time) > (scheduled < 0 ? 480 : scheduled); } catch (Exception ignored) {}
            Map<String, Object> rec = JsonStore.map("attendanceID", next("ATT", attendance), "checkInTime", time,
                    "checkInOut", "", "attendDate", date, "attendStatus", "present",
                    "absentReason", late ? "Late Clock-In" : null, "staffID", staff, "staffName", name, "selfie", selfie);
            db.add("attendance", rec, "attendanceID");
            Map<String, Object> response = JsonStore.map("message",
                    late ? "Late Clock-In recorded successfully!" : "Clock-in recorded successfully!", "record", rec);
            if (late) response.put("error", "Late Clock-In");
            return created(response);
        }
        if (today == null) throw new HttpError(400, "You must clock in first before clocking out!");
        if (!blank(text(today, "checkInOut"))) throw new HttpError(400, "You have already clocked out for today!");
        today.put("checkInOut", time); db.save("attendance", today, "attendanceID");
        return ok(JsonStore.map("message", "Clock-out recorded successfully!", "record", today));
    }

    Object manualAttendance(Map<String, Object> in) {
        String staff = text(in, "staffID"), date = text(in, "attendDate"), status = text(in, "attendStatus");
        if (blank(staff) || blank(date) || blank(status))
            throw new HttpError(400, "Missing parameters. staffID, attendDate, and attendStatus are required");
        Map<String, Object> sm = db.find("staff", "staffID", staff);
        Map<String, Object> rec = JsonStore.map("attendanceID", next("ATT", db.all("attendance")),
                "checkInTime", in.getOrDefault("checkInTime", ""), "checkInOut", in.getOrDefault("checkInOut", ""),
                "attendDate", date, "attendStatus", status, "absentReason", in.get("absentReason"),
                "staffID", staff, "staffName", sm == null ? "Unknown Staff" : sm.get("staffName"));
        db.add("attendance", rec, "attendanceID");
        return created(JsonStore.map("message", "Custom attendance logged successfully!", "record", rec));
    }

    Object attendanceStatus(String id, Map<String, Object> in) {
        String status = text(in, "attendStatus");
        if (!Arrays.asList("present", "absent").contains(status)) throw new HttpError(400, "attendStatus must be 'present' or 'absent'");
        Map<String, Object> row = null;
        for (Map<String, Object> a : db.all("attendance")) if (text(a, "attendanceID").equalsIgnoreCase(id)) { row = a; break; }
        if (row == null) throw new HttpError(404, "Attendance record not found");
        row.put("attendStatus", status); if ("present".equals(status)) row.put("absentReason", null);
        db.save("attendance", row, "attendanceID");
        return ok(JsonStore.map("message", "Attendance status updated to: " + status, "record", row));
    }

    Object applyLeave(Map<String, Object> in) {
        String staff = text(in, "staffID"), type = text(in, "leaveType"), reason = text(in, "leaveReason");
        String start = first(text(in, "leaveStartDate"), text(in, "leaveDate"));
        String end = text(in, "leaveEndDate");
        if (blank(staff) || blank(type) || blank(reason) || blank(start)) throw new HttpError(400, "All leave application fields are required");
        Map<String, Object> sm = db.find("staff", "staffID", staff); String name = sm == null ? "Unknown Staff" : text(sm, "staffName");
        int duration = 1; String supplied = text(in, "leaveDuration");
        if (!blank(supplied)) try { duration = Integer.parseInt(supplied); } catch (Exception e) { throw new IllegalArgumentException("invalid literal for int() with base 10: '" + supplied + "'"); }
        if (blank(end)) end = blank(supplied) ? start : addDays(start, duration - 1);
        else try { duration = Math.max(1, (int) (LocalDate.parse(end).toEpochDay() - LocalDate.parse(start).toEpochDay() + 1)); } catch (Exception ignored) { duration = 1; }
        Map<String, Object> leave = JsonStore.map("leaveID", next("L", db.all("leaves")), "leaveDuration", duration,
                "leaveType", type, "leaveStatus", "pending", "leaveReason", reason, "leaveDate", start,
                "leaveStart", start, "leaveEnd", end, "staffID", staff, "staffName", name,
                "attachment", in.getOrDefault("attachment", ""));
        db.add("leaves", leave, "leaveID");
        return created(JsonStore.map("message", "Leave application submitted!", "leave", leave));
    }

    Object decideLeave(String id, Map<String, Object> in) {
        String status = text(in, "status");
        if (!Arrays.asList("approved", "rejected").contains(status)) throw new HttpError(400, "Status must be approved or rejected");
        Map<String, Object> leave = db.find("leaves", "leaveID", id);
        if (leave == null) throw new HttpError(404, "Leave application not found");
        leave.put("leaveStatus", status); db.save("leaves", leave, "leaveID");
        if ("approved".equals(status)) {
            Map<String, Object> absence = JsonStore.map("attendanceID", next("ATT", db.all("attendance")),
                    "checkInTime", "", "checkInOut", "", "attendDate", leave.get("leaveDate"), "attendStatus", "absent",
                    "absentReason", "On approved Leave: " + leave.get("leaveType") + " (" + leave.get("leaveReason") + ")",
                    "staffID", leave.get("staffID"), "staffName", leave.get("staffName"));
            db.add("attendance", absence, "attendanceID");
        }
        return message("Leave application verified: " + status);
    }

    Object feedback(Map<String, Object> in) {
        String review = text(in, "feedbackReview"), id = text(in, "bookID");
        if (blank(review)) throw new HttpError(400, "Review text is required!");
        if (blank(id)) throw new HttpError(400, "A valid Booking Reference (e.g. B001, B003) is strictly required to submit feedback!");
        String clean = id.trim().toUpperCase(Locale.ROOT);
        CustomerFeedbackDA.FeedbackSubmission result = customerFeedbackDA.submit(clean, review,
                text(in, "guestName"), text(in, "custID"), LocalDate.now().toString());
        if (result.status() == CustomerFeedbackDA.FeedbackSubmission.Status.BOOKING_NOT_FOUND)
            throw new HttpError(404, "Booking code '" + result.bookingId()
                    + "' not found. Please enter a valid booking code from your invoice/receipt.");
        if (result.status() == CustomerFeedbackDA.FeedbackSubmission.Status.ALREADY_REVIEWED)
            throw new HttpError(400, "Booking code '" + result.bookingId()
                    + "' has already submitted feedback! (Rule: 1 Booking = 1 Review)");
        return created(JsonStore.map("message", "Feedback review submitted, thank you!", "feedback", result.feedback().toMap()));
    }

    Object createTicket(Map<String, Object> in) {
        String name = text(in, "guestName"), email = text(in, "guestEmail"), subject = text(in, "subject"), message = text(in, "message");
        if (blank(name) || blank(email) || blank(subject) || blank(message))
            throw new HttpError(400, "All ticket fields (Name, Email, Subject, Message) are required!");
        Map<String, Object> ticket = JsonStore.map("ticketID", next("T", db.all("tickets")),
                "custID", first(text(in, "custID"), "GUEST"), "guestName", name, "guestEmail", email,
                "subject", subject, "message", message, "status", "pending", "createdAt", LocalDate.now().toString());
        db.add("tickets", ticket, "ticketID");
        return created(JsonStore.map("message", "Support ticket opened successfully! Our training coordinators will look into it shortly.", "ticket", ticket));
    }

    Object ticketStatus(String id, Map<String, Object> in) {
        String status = text(in, "status");
        if (!Arrays.asList("pending", "resolved").contains(status)) throw new HttpError(400, "Status must be pending or resolved");
        Map<String, Object> row = null;
        for (Map<String, Object> t : db.all("tickets")) if (text(t, "ticketID").equalsIgnoreCase(id)) { row = t; break; }
        if (row == null) throw new HttpError(404, "Ticket not found");
        row.put("status", status); db.save("tickets", row, "ticketID");
        return message("Support ticket state updated: " + status);
    }

    Object createSchedule(Map<String, Object> in) {
        String staff = text(in, "staffID"), time = text(in, "shiftTime"), type = text(in, "shiftType"), date = text(in, "date");
        if (blank(staff) || blank(time) || blank(type) || blank(date)) throw new HttpError(400, "All schedule details are required");
        Map<String, Object> sm = db.find("staff", "staffID", staff);
        if (sm == null) throw new HttpError(400, "Contract staff member not found");
        for (Map<String, Object> s : db.all("schedules"))
            if (Objects.equals(s.get("staffID"), staff) && Objects.equals(s.get("date"), date))
                throw new HttpError(400, text(sm, "staffName") + " is already scheduled for a shift on " + date + "!");
        for (Map<String, Object> l : db.all("leaves")) {
            if (!Objects.equals(l.get("staffID"), staff) || !"approved".equals(l.get("leaveStatus"))) continue;
            String ls = first(text(l, "leaveStart"), text(l, "leaveDate")), le = first(text(l, "leaveEnd"), text(l, "leaveDate"));
            if (!blank(ls) && !blank(le) && ls.compareTo(date) <= 0 && date.compareTo(le) <= 0)
                throw new HttpError(400, "Cannot assign a shift to " + text(sm, "staffName") + " on " + date
                        + ". They have an approved " + l.get("leaveType") + " from " + ls + " to " + le + " (Leave ID: " + l.get("leaveID") + ").");
        }
        String start = text(in, "startShift"), end = text(in, "endShift");
        String[] halves = time.split(" - ", -1);
        if (blank(start)) start = halves.length > 1 ? halves[0] : "08:00";
        if (blank(end)) end = halves.length > 1 ? halves[1] : "16:00";
        String hours = "08:00";
        try { int mins = minutes(end) - minutes(start); if (mins < 0) mins += 1440; hours = String.format("%02d:%02d", mins / 60, mins % 60); } catch (Exception ignored) {}
        Map<String, Object> s = JsonStore.map("scheduleID", next("SCH", db.all("schedules")),
                "shiftTime", time, "shiftType", type, "staffID", staff, "staffName", sm.get("staffName"),
                "date", date, "startShift", start, "endShift", end, "totalHours", hours);
        db.add("schedules", s, "scheduleID");
        return created(JsonStore.map("message", "Shift schedule created successfully", "schedule", s));
    }

    Object updateSchedule(String id, Map<String, Object> in) {
        Map<String, Object> s = db.find("schedules", "scheduleID", id);
        if (s == null) throw new HttpError(404, "Schedule not found");
        for (String key : Arrays.asList("shiftType", "shiftTime", "startShift", "endShift", "totalHours", "date"))
            if (in.containsKey(key)) s.put(key, in.get(key));
        db.save("schedules", s, "scheduleID");
        return ok(JsonStore.map("message", "Schedule shift updated successfully", "schedule", s));
    }

    Object staffJoined() {
        Map<String, Map<String, Object>> logins = index(db.all("logins"), "userID");
        List<Map<String, Object>> result = new ArrayList<>();
        for (Map<String, Object> staff : db.all("staff")) {
            Map<String, Object> copy = copy(staff), l = logins.get(text(staff, "userID"));
            copy.put("userName", l == null ? "N/A" : l.get("userName"));
            copy.put("password", l == null ? "***" : l.get("userPassword")); result.add(copy);
        }
        return result;
    }

    Object createStaff(Map<String, Object> in) {
        String name = text(in, "staffName"), position = text(in, "staffPosition"), username = text(in, "userName"), password = text(in, "password");
        if (blank(name) || blank(position) || blank(username) || blank(password)) throw new HttpError(400, "All staff details are required");
        List<Map<String, Object>> logins = db.all("logins"), staff = db.all("staff");
        for (Map<String, Object> l : logins) if (eqIgnoreCase(l.get("userName"), username)) throw new HttpError(400, "This login username is already in use");
        Map<String, Object> l = JsonStore.map("userID", next("U", logins), "userName", username, "userPassword", password, "userRole", "staff");
        Map<String, Object> s = JsonStore.map("staffID", next("S", staff), "staffName", name, "staffPosition", position, "userID", l.get("userID"));
        db.add("logins", l, "userID"); db.add("staff", s, "staffID");
        return created(JsonStore.map("message", "New contract staff member enrolled successfully!", "staff", s));
    }

    Object deleteStaff(String id) {
        Map<String, Object> s = db.find("staff", "staffID", id);
        if (s == null) throw new HttpError(404, "Staff member not found");
        db.delete("logins", text(s, "userID")); db.delete("staff", id);
        return message("Contract staff enrollment revoked");
    }

    Object updateStaff(String id, Map<String, Object> in) {
        String name = text(in, "staffName"), position = text(in, "staffPosition");
        if (blank(name) || blank(position)) throw new HttpError(400, "Name and Position are required");
        Map<String, Object> s = db.find("staff", "staffID", id);
        if (s == null) throw new HttpError(404, "Staff member not found");
        s.put("staffName", name); s.put("staffPosition", position); db.save("staff", s, "staffID");
        return message("Staff credentials adjusted successfully");
    }

    Object updateCustomer(String id, Map<String, Object> in) {
        String name = text(in, "custName"), phone = text(in, "custPhone"), email = text(in, "custEmail");
        if (blank(name) || blank(phone)) throw new HttpError(400, "Name and Phone are required");
        CustomerProfileDA.ProfileUpdate result = customerProfileDA.update(id, name, phone, email);
        if (result.status() == CustomerProfileDA.ProfileUpdate.Status.NOT_FOUND)
            throw new HttpError(404, "Customer not found");
        if (result.status() == CustomerProfileDA.ProfileUpdate.Status.EMAIL_TAKEN)
            throw new HttpError(400, "Email is already registered by another user");
        return ok(JsonStore.map("message", "Profile updated successfully", "customer", result.customer().toMap()));
    }

    Object customerInvoices(String cust) {
        return ok(modelRows(customerPaymentsDA.invoicesForCustomer(cust)));
    }

    Object invoicePdf(HttpExchange x, String id) throws IOException {
        Map<String, Object> invoice = null;
        String requested = id.trim().toUpperCase(Locale.ROOT);
        for (Map<String, Object> i : db.all("invoices")) if (text(i, "invoiceID").trim().equalsIgnoreCase(requested)) { invoice = i; break; }
        if (invoice == null) {
            String normalized = requested.replace("INV-", "").replace("INV_", "").replace("INV", "");
            for (Map<String, Object> i : db.all("invoices"))
                if (text(i, "invoiceID").trim().toUpperCase(Locale.ROOT).replace("INV-", "").replace("INV_", "").replace("INV", "").equals(normalized)) { invoice = i; break; }
        }
        if (invoice == null && requested.startsWith("INV-")) {
            String book = requested.substring(4);
            for (Map<String, Object> i : db.all("invoices")) if (text(i, "bookID").equalsIgnoreCase(book)) { invoice = i; break; }
        }
        if (invoice == null && requested.startsWith("B"))
            for (Map<String, Object> i : db.all("invoices")) if (text(i, "bookID").equalsIgnoreCase(requested)) { invoice = i; break; }
        if (invoice == null) throw new HttpError(404, "Invoice not found");
        Map<String, Object> booking = db.find("bookings", "bookID", text(invoice, "bookID"));
        String item = booking == null ? null : text(booking, "itemName");
        String rate = booking == null ? null : "RM " + booking.get("rate");
        byte[] pdf = simplePdf(Arrays.asList("Invoice: " + id, "Booking ID: " + invoice.get("bookID"),
                item == null ? null : "Item: " + item, rate == null ? null : "Rate: " + rate));
        Headers h = x.getResponseHeaders(); h.set("Content-Type", "application/pdf");
        String filename = id.replaceAll("[^A-Za-z0-9._-]", "_");
        h.set("Content-Disposition", "attachment; filename=\"" + filename + ".pdf\"");
        x.sendResponseHeaders(200, pdf.length); x.getResponseBody().write(pdf); x.close(); return null;
    }

    private static byte[] simplePdf(List<String> lines) {
        StringBuilder text = new StringBuilder("BT\n/F1 12 Tf\n100 800 Td\n");
        boolean first = true;
        for (String line : lines) if (line != null) {
            if (!first) text.append("0 -20 Td\n"); first = false;
            text.append("(").append(line.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)"))
                    .append(") Tj\n");
        }
        text.append("ET");
        String stream = text.toString();
        String[] objs = {"<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
                "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
                "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
                "<< /Length " + stream.getBytes(StandardCharsets.ISO_8859_1).length + " >>\nstream\n" + stream + "\nendstream"};
        StringBuilder out = new StringBuilder("%PDF-1.4\n");
        List<Integer> offsets = new ArrayList<>(); offsets.add(0);
        for (int i = 0; i < objs.length; i++) { offsets.add(out.toString().getBytes(StandardCharsets.ISO_8859_1).length); out.append(i + 1).append(" 0 obj\n").append(objs[i]).append("\nendobj\n"); }
        int xref = out.toString().getBytes(StandardCharsets.ISO_8859_1).length;
        out.append("xref\n0 ").append(objs.length + 1).append("\n0000000000 65535 f \n");
        for (int i = 1; i < offsets.size(); i++) out.append(String.format("%010d 00000 n \n", offsets.get(i)));
        out.append("trailer\n<< /Size ").append(objs.length + 1).append(" /Root 1 0 R >>\nstartxref\n").append(xref).append("\n%%EOF");
        return out.toString().getBytes(StandardCharsets.ISO_8859_1);
    }

    Object filterReverse(String collection, String key, String value) {
        List<Map<String, Object>> result = new ArrayList<>();
        for (Map<String, Object> row : db.all(collection)) if (Objects.equals(row.get(key), value)) result.add(row);
        return ok(reversed(result));
    }

    private static String addDays(String date, int days) {
        try { return LocalDate.parse(date).plusDays(days).toString(); } catch (Exception e) { return date; }
    }
    private static int minutes(String time) {
        String[] p = time.split(":"); return Integer.parseInt(p[0]) * 60 + Integer.parseInt(p[1]);
    }
    public static String next(String prefix, List<Map<String, Object>> rows) {
        return JsonStore.nextId(prefix, rows);
    }
    private static String text(Map<String, Object> map, String key) {
        Object value = map.get(key); return value == null ? null : String.valueOf(value);
    }
    private static String first(String a, String b) { return blank(a) ? b : a; }
    private static boolean blank(String s) { return s == null || s.isEmpty(); }
    private static boolean eqIgnoreCase(Object a, String b) { return a != null && b != null && String.valueOf(a).equalsIgnoreCase(b); }
    private static double number(Object n) { try { return Double.parseDouble(String.valueOf(n)); } catch (Exception e) { return Double.NaN; } }
    private static Map<String, Object> copy(Map<String, Object> value) { return new LinkedHashMap<>(value); }
    private static Map<String, Map<String, Object>> index(List<Map<String, Object>> rows, String key) {
        Map<String, Map<String, Object>> result = new HashMap<>();
        for (Map<String, Object> row : rows) result.put(text(row, key), row);
        return result;
    }
    static List<Map<String, Object>> reversed(List<Map<String, Object>> source) {
        List<Map<String, Object>> result = new ArrayList<>(source); Collections.reverse(result); return result;
    }
    private static List<Map<String, Object>> modelRows(List<? extends ModelRecord> models) {
        List<Map<String, Object>> rows = new ArrayList<>(models.size());
        for (ModelRecord model : models) rows.add(model.toMap());
        return rows;
    }
    static Object[] ok(Object value) { return new Object[]{200, value}; }
    static Object[] created(Object value) { return new Object[]{201, value}; }
    static Object[] created(Object value, String code) { return new Object[]{201, value}; }
    static Object[] message(String message) { return ok(JsonStore.map("message", message)); }
    private static String queryValue(HttpExchange x, String key) { return query(x).get(key); }
    private static Map<String, String> query(HttpExchange x) {
        Map<String, String> result = new HashMap<>();
        String raw = x.getRequestURI().getRawQuery(); if (raw == null) return result;
        for (String item : raw.split("&")) {
            String[] p = item.split("=", 2);
            try { result.put(URLDecoder.decode(p[0], "UTF-8"), p.length > 1 ? URLDecoder.decode(p[1], "UTF-8") : ""); }
            catch (Exception ignored) {}
        }
        return result;
    }

    private static Object readBody(HttpExchange x) throws IOException {
        byte[] bytes = x.getRequestBody().readAllBytes();
        if (bytes.length == 0) return new LinkedHashMap<String, Object>();
        return JsonStore.JSON.readValue(bytes, Object.class);
    }
    @SuppressWarnings("unchecked") private static Map<String, Object> cast(Object object) { return (Map<String, Object>) object; }
    private static void sendJson(HttpExchange x, int status, Object value) throws IOException {
        byte[] bytes = JsonStore.JSON.writeValueAsBytes(value);
        x.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        x.sendResponseHeaders(status, bytes.length); x.getResponseBody().write(bytes); x.close();
    }
    private static void serveStatic(HttpExchange x, String path) throws IOException {
        if (!"GET".equalsIgnoreCase(x.getRequestMethod()) && !"HEAD".equalsIgnoreCase(x.getRequestMethod())) {
            sendJson(x, 405, JsonStore.map("error", "Method Not Allowed")); return;
        }
        String relative = path.equals("/") ? "index.html" : path.substring(1);
        Path root = Path.of("public");
        Path requested = root.resolve(relative).normalize();
        if (!requested.startsWith(root)) { sendJson(x, 404, JsonStore.map("error", "Not Found")); return; }
        String resource = requested.toString().replace('\\', '/');
        InputStream input = ApiHandler.class.getClassLoader().getResourceAsStream(resource);
        if (input == null && !relative.contains(".")) {
            resource = "public/index.html";
            input = ApiHandler.class.getClassLoader().getResourceAsStream(resource);
        }
        if (input == null) { sendJson(x, 404, JsonStore.map("error", "Not Found")); return; }
        byte[] bytes = input.readAllBytes(); input.close();
        String ext = resource.substring(resource.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
        String type = switch (ext) {
            case "html" -> "text/html";
            case "js" -> "application/javascript";
            case "css" -> "text/css";
            case "svg" -> "image/svg+xml";
            case "png" -> "image/png";
            case "jpg", "jpeg" -> "image/jpeg";
            default -> "application/octet-stream";
        };
        x.getResponseHeaders().set("Content-Type", type + (type.startsWith("text/") ? "; charset=utf-8" : ""));
        x.sendResponseHeaders(200, "HEAD".equalsIgnoreCase(x.getRequestMethod()) ? -1 : bytes.length);
        if (!"HEAD".equalsIgnoreCase(x.getRequestMethod())) x.getResponseBody().write(bytes);
        x.close();
    }
    public static final class HttpError extends RuntimeException {
        public final int status; HttpError(int status, String message) { super(message); this.status = status; }
    }
}
