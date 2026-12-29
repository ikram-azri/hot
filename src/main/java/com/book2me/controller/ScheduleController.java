package com.book2me.controller;

import com.sun.net.httpserver.HttpExchange;
import java.util.Map;

/** Handles schedule creation, lookup, and shift updates. */
final class ScheduleController implements ApiController {
    private final ApiHandler api;
    ScheduleController(ApiHandler api) { this.api = api; }
    @Override public Object handle(String path, String method, String[] parts, HttpExchange x, Map<String, Object> in) {
        if (path.equals("/api/schedule/all") && method.equals("GET")) return ApiHandler.ok(ApiHandler.reversed(api.db.all("schedules")));
        if (path.equals("/api/schedule/create") && method.equals("POST")) return api.createSchedule(in);
        if (parts.length == 5 && parts[1].equals("api") && parts[2].equals("schedule")
                && parts[3].equals("staff") && method.equals("GET")) return api.filterReverse("schedules", "staffID", parts[4]);
        if (parts.length == 4 && parts[1].equals("api") && parts[2].equals("schedule")) {
            String id = parts[3];
            if (method.equals("GET")) return api.filterReverse("schedules", "staffID", id);
            if (method.equals("DELETE")) { api.db.delete("schedules", id); return ApiHandler.message("Schedule shift deleted"); }
            if (method.equals("PATCH")) return api.updateSchedule(id, in);
        }
        return null;
    }
}
