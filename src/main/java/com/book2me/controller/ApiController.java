package com.book2me.controller;

import com.sun.net.httpserver.HttpExchange;
import java.util.Map;

/** A feature controller that recognizes and handles its API routes. */
interface ApiController {
    Object handle(String path, String method, String[] parts, HttpExchange exchange, Map<String, Object> input) throws Exception;
}
