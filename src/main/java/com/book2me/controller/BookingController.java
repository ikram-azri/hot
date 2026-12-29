package com.book2me.controller;

import com.sun.net.httpserver.HttpExchange;
import java.util.Map;

/** Handles availability, customer booking, and booking administration routes. */
final class BookingController implements ApiController {
    private final ApiHandler api;
    BookingController(ApiHandler api) { this.api = api; }
    @Override public Object handle(String path, String method, String[] parts, HttpExchange x, Map<String, Object> in) {
        if (path.equals("/api/bookings/check-availability") && method.equals("GET")) return api.availability(x);
        if (path.equals("/api/bookings/create") && method.equals("POST")) return api.createBooking(in);
        if (path.equals("/api/bookings/all") && method.equals("GET")) return ApiHandler.ok(api.joinBookings());
        if (parts.length == 5 && parts[1].equals("api") && parts[2].equals("bookings")) {
            if (method.equals("GET") && parts[3].equals("customer")) return api.customerBookings(parts[4]);
            if (method.equals("POST") && parts[4].equals("cancel")) return api.cancelCustomerBooking(parts[3], in);
            if (parts[4].equals("status") && method.equals("PATCH")) return api.bookingStatus(parts[3], in);
            if (parts[4].equals("date") && method.equals("PATCH")) return api.bookingDate(parts[3], in);
        }
        if (parts.length == 4 && parts[1].equals("api") && parts[2].equals("bookings") && method.equals("GET"))
            return api.customerBookings(parts[3]);
        return null;
    }
}
