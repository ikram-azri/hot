package com.book2me.controller;

import com.sun.net.httpserver.HttpExchange;
import java.util.Map;

/** Handles customer profile updates. */
final class CustomerController implements ApiController {
    private final ApiHandler api;
    CustomerController(ApiHandler api) { this.api = api; }
    @Override public Object handle(String path, String method, String[] parts, HttpExchange x, Map<String, Object> in) {
        if (parts.length == 4 && parts[1].equals("api") && parts[2].equals("customer") && method.equals("PATCH"))
            return api.updateCustomer(parts[3], in);
        return null;
    }
}
