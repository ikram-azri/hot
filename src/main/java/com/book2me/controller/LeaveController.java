package com.book2me.controller;

import com.sun.net.httpserver.HttpExchange;
import java.util.Map;

/** Handles leave applications and approval routes. */
final class LeaveController implements ApiController {
    private final ApiHandler api;
    LeaveController(ApiHandler api) { this.api = api; }
    @Override public Object handle(String path, String method, String[] parts, HttpExchange x, Map<String, Object> in) {
        if (path.equals("/api/leave/apply") && method.equals("POST")) return api.applyLeave(in);
        if (path.equals("/api/leave/all") && method.equals("GET")) return ApiHandler.ok(ApiHandler.reversed(api.db.all("leaves")));
        if (parts.length == 5 && parts[1].equals("api") && parts[2].equals("leave")) {
            if (method.equals("GET") && parts[3].equals("staff")) return api.filterReverse("leaves", "staffID", parts[4]);
            if (parts[4].equals("approve") && method.equals("PATCH")) return api.decideLeave(parts[3], in);
        }
        if (parts.length == 4 && parts[1].equals("api") && parts[2].equals("leave") && method.equals("GET"))
            return api.filterReverse("leaves", "staffID", parts[3]);
        return null;
    }
}
