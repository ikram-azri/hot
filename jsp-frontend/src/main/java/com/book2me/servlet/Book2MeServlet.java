package com.book2me.servlet;

import com.book2me.JsonStore;
import com.book2me.controller.ApiHandler;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;

/** Tomcat entry point for all Book2Me API requests. */
public final class Book2MeServlet extends HttpServlet {
    private static final ObjectMapper JSON = new ObjectMapper();
    private ApiHandler routes;

    @Override public void init() throws ServletException {
        Object configuredStore = getServletContext().getAttribute(Book2MeStartupListener.STORE_ATTRIBUTE);
        if (!(configuredStore instanceof JsonStore sharedStore))
            throw new ServletException("Book2Me database store was not initialized");
        routes = new ApiHandler(sharedStore);
    }

    @Override protected void service(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setHeader("Access-Control-Allow-Origin", "*");
        response.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
        response.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            response.setStatus(HttpServletResponse.SC_NO_CONTENT);
            return;
        }
        try {
            String path = URLDecoder.decode(request.getRequestURI().substring(request.getContextPath().length()), StandardCharsets.UTF_8);
            ServletHttpExchange exchange = new ServletHttpExchange(request, response);
            byte[] bodyBytes = request.getInputStream().readAllBytes();
            Object body = bodyBytes.length == 0
                    ? new LinkedHashMap<String, Object>()
                    : JSON.readValue(bodyBytes, Object.class);
            Map<String, Object> input = body instanceof Map<?, ?> map ? cast(map) : new LinkedHashMap<>();
            Object result = routes.route(exchange, path, input);
            if (result == null) return;
            Object[] resultParts = (Object[]) result;
            response.setStatus((Integer) resultParts[0]);
            response.setContentType("application/json; charset=utf-8");
            JSON.writeValue(response.getOutputStream(), resultParts[1]);
        } catch (ApiHandler.HttpError error) {
            sendError(response, error.status, error.getMessage());
        } catch (Exception error) {
            sendError(response, HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                    error.getMessage() == null ? "Internal Server Error" : error.getMessage());
        }
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> cast(Map<?, ?> map) { return (Map<String, Object>) map; }

    private static void sendError(HttpServletResponse response, int status, String message) throws IOException {
        if (response.isCommitted()) return;
        response.resetBuffer();
        response.setStatus(status);
        response.setContentType("application/json; charset=utf-8");
        JSON.writeValue(response.getOutputStream(), Map.of("error", message));
    }
}
