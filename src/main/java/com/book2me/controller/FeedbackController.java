package com.book2me.controller;

import com.sun.net.httpserver.HttpExchange;
import java.util.Map;

/** Handles customer feedback submissions and listing. */
final class FeedbackController implements ApiController {
    private final ApiHandler api;
    FeedbackController(ApiHandler api) { this.api = api; }
    @Override public Object handle(String path, String method, String[] parts, HttpExchange x, Map<String, Object> in) {
        if (path.equals("/api/feedback/submit") && method.equals("POST")) return api.feedback(in);
        if (path.equals("/api/feedback/all") && method.equals("GET")) return ApiHandler.ok(api.customerFeedbackDA.newestFirst());
        return null;
    }
}
