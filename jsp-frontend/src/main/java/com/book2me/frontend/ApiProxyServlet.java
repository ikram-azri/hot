package com.book2me.frontend;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.net.http.HttpResponse;

public final class ApiProxyServlet extends HttpServlet {
    private static final System.Logger LOGGER = System.getLogger(ApiProxyServlet.class.getName());
    private BackendApiClient client;

    @Override
    public void init() throws ServletException {
        try {
            client = new BackendApiClient();
        } catch (IOException error) {
            throw new ServletException("Unable to configure the Book2Me API proxy", error);
        }
    }

    @Override
    protected void service(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            HttpResponse<byte[]> upstream = client.forward(request);
            response.setStatus(upstream.statusCode());
            upstream.headers().firstValue("Content-Type")
                    .ifPresent(value -> response.setHeader("Content-Type", value));
            upstream.headers().firstValue("Content-Disposition")
                    .ifPresent(value -> response.setHeader("Content-Disposition", value));
            upstream.headers().firstValue("Cache-Control")
                    .ifPresent(value -> response.setHeader("Cache-Control", value));
            for (String cookie : upstream.headers().allValues("Set-Cookie")) {
                response.addHeader("Set-Cookie", cookie);
            }
            if (!request.getMethod().equals("HEAD")
                    && upstream.statusCode() != HttpServletResponse.SC_NO_CONTENT
                    && upstream.statusCode() != HttpServletResponse.SC_NOT_MODIFIED) {
                response.getOutputStream().write(upstream.body());
            }
        } catch (InterruptedException error) {
            Thread.currentThread().interrupt();
            LOGGER.log(System.Logger.Level.WARNING, "Book2Me backend request was interrupted", error);
            sendProxyError(response, "Backend request interrupted");
        } catch (IOException | IllegalArgumentException error) {
            LOGGER.log(System.Logger.Level.WARNING, "Book2Me backend request failed", error);
            sendProxyError(response, "Cannot connect to the Book2Me API");
        }
    }

    private static void sendProxyError(HttpServletResponse response, String message) throws IOException {
        if (response.isCommitted()) {
            return;
        }
        response.reset();
        response.setStatus(HttpServletResponse.SC_BAD_GATEWAY);
        response.setContentType("application/json; charset=utf-8");
        response.getWriter().write("{\"error\":\"" + message + "\"}");
    }
}
