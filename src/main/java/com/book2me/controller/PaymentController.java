package com.book2me.controller;

import com.sun.net.httpserver.HttpExchange;
import java.util.Map;

/** Handles payment creation, lookup, and verification routes. */
final class PaymentController implements ApiController {
    private final ApiHandler api;
    PaymentController(ApiHandler api) { this.api = api; }
    @Override public Object handle(String path, String method, String[] parts, HttpExchange x, Map<String, Object> in) {
        if (path.equals("/api/payments/create") && method.equals("POST")) return api.createPayment(in);
        if (path.equals("/api/payments/all") && method.equals("GET")) return ApiHandler.ok(api.allPayments());
        if (parts.length == 5 && parts[1].equals("api") && parts[2].equals("payments")) {
            if (method.equals("GET") && parts[3].equals("customer")) return api.customerPayments(parts[4]);
            if (parts[4].equals("verify") && method.equals("PATCH")) return api.verifyPayment(parts[3], in);
        }
        if (parts.length == 4 && parts[1].equals("api") && parts[2].equals("payments") && method.equals("GET"))
            return api.customerPayments(parts[3]);
        return null;
    }
}
