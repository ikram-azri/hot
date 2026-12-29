package com.book2me;

import com.book2me.controller.ApiHandler;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.io.InputStream;
import java.net.InetSocketAddress;
import java.util.Properties;
import java.util.concurrent.Executors;

public final class HotelServer {
    private HotelServer() {}

    public static void main(String[] args) throws IOException {
        JsonStore store = new JsonStore();
        store.initialize();
        Properties config = new Properties();
        try (InputStream in = HotelServer.class.getClassLoader().getResourceAsStream("application.properties")) {
            if (in == null) throw new IllegalStateException("Missing classpath application.properties");
            config.load(in);
        }
        String host = System.getProperty("server.host", config.getProperty("server.host", "0.0.0.0"));
        int port = Integer.parseInt(System.getProperty("server.port", config.getProperty("server.port", "5000")));
        HttpServer server = HttpServer.create(new InetSocketAddress(host, port), 0);
        server.createContext("/", new ApiHandler(store));
        server.setExecutor(Executors.newCachedThreadPool());
        server.start();
        System.out.println("Book2Me Java server listening on port " + port);
    }
}
