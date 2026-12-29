package com.book2me.servlet;

import jakarta.servlet.ServletContextEvent;
import jakarta.servlet.ServletContextListener;
import com.book2me.JsonStore;
import java.io.InputStream;
import java.util.Properties;

/** Initializes the shared database store once when the JSP application starts. */
public final class Book2MeStartupListener implements ServletContextListener {
    public static final String STORE_ATTRIBUTE = JsonStore.class.getName();

    @Override public void contextInitialized(ServletContextEvent event) {
        Properties settings = new Properties();
        try (InputStream input = event.getServletContext().getResourceAsStream("/WEB-INF/book2me-db.properties")) {
            if (input == null) throw new IllegalStateException("Missing /WEB-INF/book2me-db.properties");
            settings.load(input);
        } catch (Exception error) {
            throw new IllegalStateException("Unable to load Book2Me database settings", error);
        }
        settings.replaceAll((key, value) -> unquote(String.valueOf(value)));
        override(settings, "db.host", "BOOK2ME_DB_HOST");
        override(settings, "db.port", "BOOK2ME_DB_PORT");
        override(settings, "db.name", "BOOK2ME_DB_NAME");
        override(settings, "db.username", "BOOK2ME_DB_USERNAME");
        override(settings, "db.password", "BOOK2ME_DB_PASSWORD");
        override(settings, "db.allowPublicKeyRetrieval", "BOOK2ME_DB_ALLOW_PUBLIC_KEY_RETRIEVAL");

        JsonStore store = new JsonStore();
        store.initialize(settings);
        event.getServletContext().setAttribute(STORE_ATTRIBUTE, store);
    }

    private static void override(Properties settings, String key, String environmentName) {
        String value = System.getProperty(key);
        if (value == null || value.isBlank()) value = System.getenv(environmentName);
        if (value != null && !value.isBlank()) settings.setProperty(key, unquote(value));
    }

    private static String unquote(String value) {
        String trimmed = value.trim();
        if (trimmed.length() >= 2) {
            char first = trimmed.charAt(0), last = trimmed.charAt(trimmed.length() - 1);
            if ((first == '\'' && last == '\'') || (first == '"' && last == '"'))
                return trimmed.substring(1, trimmed.length() - 1);
        }
        return trimmed;
    }
}
