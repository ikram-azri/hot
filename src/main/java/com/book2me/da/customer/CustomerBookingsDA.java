package com.book2me.da.customer;

import com.book2me.JsonStore;
import com.book2me.model.BookingModel;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

public final class CustomerBookingsDA {
    private final JsonStore store;

    public CustomerBookingsDA(JsonStore store) {
        this.store = store;
    }

    public List<BookingModel> findForCustomer(String customerId) {
        List<Map<String, Object>> bookings = new ArrayList<>();
        for (Map<String, Object> booking : store.all("bookings")) {
            if (Objects.equals(booking.get("custID"), customerId)) bookings.add(booking);
        }
        List<BookingModel> result = new ArrayList<>();
        for (Map<String, Object> booking : withDisplayStatuses(bookings)) result.add(BookingModel.fromMap(booking));
        return result;
    }

    public String nextBookingId() {
        return JsonStore.nextId("B", store.all("bookings"));
    }

    public boolean conflicts(String type, String itemId, String start, String end) {
        for (Map<String, Object> booking : store.all("bookings")) {
            if (!Objects.equals(booking.get("bookType"), type)
                    || !Objects.equals(booking.get("itemId"), itemId)
                    || "cancelled".equals(booking.get("bookStatus"))) {
                continue;
            }
            String bookedStart = text(booking, "bookDate");
            String bookedEnd = text(booking, "checkOutDate");
            if (blank(bookedEnd)) bookedEnd = BookingDateRules.defaultEnd(bookedStart, "room".equals(type));
            if (BookingDateRules.overlaps(type, start, end, bookedStart, bookedEnd)) return true;
        }
        return false;
    }

    public void add(Map<String, Object> booking) {
        store.add("bookings", booking, "bookID");
    }

    public Map<String, Object> cancel(String bookingId, String customerId, java.time.LocalDateTime now) {
        return store.cancelCustomerBooking(bookingId, customerId, now);
    }

    public List<Map<String, Object>> withDisplayStatuses(List<Map<String, Object>> bookings) {
        Map<String, List<String>> paymentStatuses = new HashMap<>();
        for (Map<String, Object> payment : store.all("payments")) {
            paymentStatuses.computeIfAbsent(text(payment, "bookID"), ignored -> new ArrayList<>())
                    .add(text(payment, "paymentStatus"));
        }
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Kuala_Lumpur"));
        for (Map<String, Object> booking : bookings) {
            booking.put("displayStatus", displayStatus(booking,
                    paymentStatuses.getOrDefault(text(booking, "bookID"), Collections.emptyList()), today));
        }
        Collections.reverse(bookings);
        return bookings;
    }

    public static String displayStatus(Map<String, Object> booking, List<String> paymentStatuses, LocalDate today) {
        String status = text(booking, "bookStatus");
        String cancellationReason = text(booking, "cancellationReason");
        if ("cancelled".equals(status) || "timed_out".equals(status)) {
            if ("timeout".equals(cancellationReason) || paymentStatuses.contains("timeout")) return "timed_out";
            if (paymentStatuses.contains("refunded")) return "cancelled_refunded";
            if (paymentStatuses.contains("forfeited")) return "cancelled_no_refund";
            if ("admin".equals(cancellationReason)) return "cancelled_admin";
            if ("customer".equals(cancellationReason)
                    && Collections.disjoint(paymentStatuses, Arrays.asList("verified", "refunded", "forfeited"))) {
                return "cancelled_unpaid";
            }
            if ("customer".equals(cancellationReason)) return "cancelled_customer";
            return "cancelled_legacy";
        }
        if ("verified".equals(status) || "paid".equals(status)) {
            String checkOutDate = text(booking, "checkOutDate");
            if (blank(checkOutDate)) checkOutDate = text(booking, "bookDate");
            try {
                if (LocalDate.parse(checkOutDate).isBefore(today)) return "completed";
            } catch (RuntimeException ignored) {
                return status;
            }
            return "confirmed";
        }
        return status;
    }

    private static String text(Map<String, Object> map, String key) {
        Object value = map.get(key);
        return value == null ? null : String.valueOf(value);
    }

    private static boolean blank(String value) {
        return value == null || value.isEmpty();
    }
}
