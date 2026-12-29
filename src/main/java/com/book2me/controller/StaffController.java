package com.book2me.controller;

import com.sun.net.httpserver.HttpExchange;
import java.util.Map;

/** Handles staff directory creation, updates, and removal. */
final class StaffController implements ApiController {
    private final ApiHandler api;
    StaffController(ApiHandler api) { this.api = api; }
    @Override public Object handle(String path, String method, String[] parts, HttpExchange x, Map<String, Object> in) {
        if (path.equals("/api/staff/all") && method.equals("GET")) return ApiHandler.ok(api.staffJoined());
        if (path.equals("/api/staff/create") && method.equals("POST")) return api.createStaff(in);
        if (parts.length == 4 && parts[1].equals("api") && parts[2].equals("staff")) {
            if (method.equals("DELETE")) return api.deleteStaff(parts[3]);
            if (method.equals("PUT")) return api.updateStaff(parts[3], in);
        }
        return null;
    }
}
