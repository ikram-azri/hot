package com.book2me.controller;

import com.sun.net.httpserver.HttpExchange;
import java.util.Map;

/** Handles support-ticket creation, listing, and status updates. */
final class TicketController implements ApiController {
    private final ApiHandler api;
    TicketController(ApiHandler api) { this.api = api; }
    @Override public Object handle(String path, String method, String[] parts, HttpExchange x, Map<String, Object> in) {
        if (path.equals("/api/tickets/create") && method.equals("POST")) return api.createTicket(in);
        if (path.equals("/api/tickets/all") && method.equals("GET")) return ApiHandler.ok(ApiHandler.reversed(api.db.all("tickets")));
        if (parts.length == 5 && parts[1].equals("api") && parts[2].equals("tickets")
                && parts[4].equals("status") && method.equals("PATCH")) return api.ticketStatus(parts[3], in);
        return null;
    }
}
