package com.book2me.da.customer;

import java.time.LocalDate;

public final class BookingDateRules {
    private BookingDateRules() {}

    public static boolean overlaps(String type, String a, String b, String c, String d) {
        return "room".equals(type) ? a.compareTo(d) < 0 && b.compareTo(c) > 0
                : a.compareTo(d) <= 0 && b.compareTo(c) >= 0;
    }

    public static String defaultEnd(String date, boolean room) {
        if (!room) return date;
        try {
            return LocalDate.parse(date).plusDays(1).toString();
        } catch (Exception e) {
            return date;
        }
    }
}
