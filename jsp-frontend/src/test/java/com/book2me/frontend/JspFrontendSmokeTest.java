package com.book2me.frontend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import jakarta.servlet.Servlet;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import org.apache.catalina.Context;
import org.apache.catalina.startup.Tomcat;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class JspFrontendSmokeTest {
    @TempDir
    Path tempDirectory;

    private Tomcat tomcat;
    private int port;

    @BeforeEach
    void startTomcat() throws Exception {
        tomcat = new Tomcat();
        tomcat.setBaseDir(tempDirectory.toString());
        tomcat.setPort(0);
        tomcat.getConnector().setProperty("address", "127.0.0.1");

        Path webapp = copyWebAppWithoutProductionApi(Path.of("src/main/webapp").toAbsolutePath());
        Context context = tomcat.addWebapp("", webapp.toString());
        context.setParentClassLoader(getClass().getClassLoader());
        register(context, "PortalServlet", new PortalServlet(), "/portal");

        tomcat.start();
        port = tomcat.getConnector().getLocalPort();
    }

    @AfterEach
    void stopTomcat() throws Exception {
        if (tomcat != null) {
            tomcat.stop();
            tomcat.destroy();
        }
    }

    @Test
    void rendersThePortalAndServesItsAssets() throws Exception {
        HttpClient client = HttpClient.newHttpClient();
        HttpResponse<String> page = client.send(
                HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/")).GET().build(),
                HttpResponse.BodyHandlers.ofString());
        assertEquals(200, page.statusCode());
        assertTrue(page.body().contains("data-screen-view=\"landing\""));
        assertTrue(page.body().contains("data-screen-view=\"customer\""));
        assertTrue(page.body().contains(">Check-in/out</label>"));
        assertTrue(page.body().contains("id=\"checking-availability\""));
        assertTrue(page.body().contains("id=\"available-items-list\""));
        assertTrue(page.body().contains("id=\"available-item-template\""));
        assertTrue(page.body().contains("id=\"booking-empty-state\""));
        assertTrue(page.body().contains("data-profile-editing=\"false\""));
        assertTrue(page.body().contains("♙"));
        assertTrue(page.body().contains("readonly aria-readonly=\"true\""));
        assertTrue(page.body().contains("data-screen-view=\"staff\""));
        assertTrue(page.body().contains("data-screen-view=\"admin\""));
        assertTrue(page.body().contains("value=\"Super Real Twins\""));
        assertTrue(page.body().contains("value=\"Super Real King\""));
        assertTrue(page.body().contains("value=\"Suite\""));
        assertTrue(page.body().contains("value=\"Family Room\""));
        assertTrue(page.body().contains("40 rooms across four types"));
        assertTrue(page.body().contains("/assets/js/app.js"));

        HttpResponse<String> stylesheet = client.send(
                HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/assets/css/portal.css")).GET().build(),
                HttpResponse.BodyHandlers.ofString());
        assertEquals(200, stylesheet.statusCode());

        HttpResponse<String> script = client.send(
                HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/assets/js/app.js")).GET().build(),
                HttpResponse.BodyHandlers.ofString());
        assertEquals(200, script.statusCode());
        assertTrue(script.body().contains("const apiUrl"));

        HttpResponse<byte[]> logo = client.send(
                HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/assets/images/Logo.png")).GET().build(),
                HttpResponse.BodyHandlers.ofByteArray());
        assertEquals(200, logo.statusCode());
        assertTrue(logo.body().length > 0);

    }

    private Path copyWebAppWithoutProductionApi(Path source) throws IOException {
        Path copy = tempDirectory.resolve("webapp");
        try (var paths = Files.walk(source)) {
            for (Path path : paths.toList()) {
                Path destination = copy.resolve(source.relativize(path));
                if (Files.isDirectory(path)) Files.createDirectories(destination);
                else Files.copy(path, destination, StandardCopyOption.REPLACE_EXISTING);
            }
        }
        Path descriptor = copy.resolve("WEB-INF/web.xml");
        Files.writeString(descriptor, """
                <?xml version="1.0" encoding="UTF-8"?>
                <web-app xmlns="https://jakarta.ee/xml/ns/jakartaee"
                         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
                         xsi:schemaLocation="https://jakarta.ee/xml/ns/jakartaee https://jakarta.ee/xml/ns/jakartaee/web-app_6_0.xsd"
                         version="6.0">
                  <welcome-file-list><welcome-file>index.jsp</welcome-file></welcome-file-list>
                </web-app>
                """);
        return copy;
    }

    private static void register(Context context, String name, Servlet servlet, String mapping) {
        Tomcat.addServlet(context, name, servlet);
        context.addServletMappingDecoded(mapping, name);
    }
}
