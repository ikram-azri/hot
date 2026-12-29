package com.book2me.servlet;

import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpPrincipal;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URI;
import java.util.Enumeration;

/** Adapts a Tomcat request to the existing API route layer during migration. */
final class ServletHttpExchange extends HttpExchange {
    private final HttpServletRequest request;
    private final HttpServletResponse response;
    private final URI requestUri;
    private final Headers requestHeaders = new Headers();
    private final Headers responseHeaders = new Headers();
    private int responseCode = -1;

    ServletHttpExchange(HttpServletRequest request, HttpServletResponse response) {
        this.request = request;
        this.response = response;
        String path = request.getRequestURI().substring(request.getContextPath().length());
        String query = request.getQueryString();
        this.requestUri = URI.create(path + (query == null ? "" : "?" + query));
        Enumeration<String> names = request.getHeaderNames();
        while (names != null && names.hasMoreElements()) {
            String name = names.nextElement();
            Enumeration<String> values = request.getHeaders(name);
            while (values.hasMoreElements()) requestHeaders.add(name, values.nextElement());
        }
    }

    @Override public Headers getRequestHeaders() { return requestHeaders; }
    @Override public Headers getResponseHeaders() { return responseHeaders; }
    @Override public URI getRequestURI() { return requestUri; }
    @Override public String getRequestMethod() { return request.getMethod(); }
    @Override public com.sun.net.httpserver.HttpContext getHttpContext() { return null; }
    @Override public void close() {
        try { response.getOutputStream().flush(); }
        catch (IOException error) { throw new IllegalStateException(error); }
    }
    @Override public InputStream getRequestBody() {
        try { return request.getInputStream(); }
        catch (IOException error) { throw new IllegalStateException(error); }
    }
    @Override public OutputStream getResponseBody() {
        try { return response.getOutputStream(); }
        catch (IOException error) { throw new IllegalStateException(error); }
    }
    @Override public void sendResponseHeaders(int code, long length) throws IOException {
        responseCode = code;
        response.setStatus(code);
        for (var entry : responseHeaders.entrySet()) {
            for (String value : entry.getValue()) response.addHeader(entry.getKey(), value);
        }
        if (length >= 0) response.setContentLengthLong(length);
    }
    @Override public InetSocketAddress getRemoteAddress() { return null; }
    @Override public int getResponseCode() { return responseCode; }
    @Override public InetSocketAddress getLocalAddress() { return null; }
    @Override public String getProtocol() { return request.getProtocol(); }
    @Override public Object getAttribute(String name) { return request.getAttribute(name); }
    @Override public void setAttribute(String name, Object value) { request.setAttribute(name, value); }
    @Override public void setStreams(InputStream input, OutputStream output) { }
    @Override public HttpPrincipal getPrincipal() { return null; }
}
