package com.book2me.controller;

import com.sun.net.httpserver.HttpExchange;
import java.util.Map;

/** Handles registration and login API actions. */
final class AuthenticationController implements ApiController {
    private final ApiHandler api;
    AuthenticationController(ApiHandler api) { this.api = api; }
    @Override public Object handle(String path, String method, String[] parts, HttpExchange x, Map<String, Object> in) {
        if (path.equals("/api/auth/register") && method.equals("POST")) return api.register(in);
        if (path.equals("/api/auth/login") && method.equals("POST")) return api.login(in);
        return null;
    }
}
