package com.book2me.controller;

import com.sun.net.httpserver.HttpExchange;
import java.util.Map;

/** Handles room and hall catalog requests. */
final class AssetController implements ApiController {
    private final ApiHandler api;
    AssetController(ApiHandler api) { this.api = api; }
    @Override public Object handle(String path, String method, String[] parts, HttpExchange x, Map<String, Object> in) {
        if (path.equals("/api/assets/all") && method.equals("GET")) return ApiHandler.ok(api.customerAvailabilityDA.allAssets());
        return null;
    }
}
