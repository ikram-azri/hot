package com.book2me.controller;

import com.sun.net.httpserver.HttpExchange;
import java.util.Map;

/** Handles staff clocking, manual attendance, and attendance administration. */
final class AttendanceController implements ApiController {
    private final ApiHandler api;
    AttendanceController(ApiHandler api) { this.api = api; }
    @Override public Object handle(String path, String method, String[] parts, HttpExchange x, Map<String, Object> in) {
        if (path.equals("/api/attendance/clock") && method.equals("POST")) return api.clock(in);
        if (path.equals("/api/attendance/all") && method.equals("GET")) return ApiHandler.ok(ApiHandler.reversed(api.db.all("attendance")));
        if (path.equals("/api/attendance/manual") && method.equals("POST")) return api.manualAttendance(in);
        if (parts.length == 5 && parts[1].equals("api") && parts[2].equals("attendance")) {
            if (method.equals("GET") && parts[3].equals("staff")) return api.filterReverse("attendance", "staffID", parts[4]);
            if (parts[4].equals("status") && method.equals("PATCH")) return api.attendanceStatus(parts[3], in);
        }
        if (parts.length == 4 && parts[1].equals("api") && parts[2].equals("attendance") && method.equals("GET"))
            return api.filterReverse("attendance", "staffID", parts[3]);
        return null;
    }
}
