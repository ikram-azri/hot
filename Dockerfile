FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /workspace

COPY jsp-frontend/pom.xml jsp-frontend/pom.xml
COPY jsp-frontend/src jsp-frontend/src
COPY src/main/java src/main/java

RUN mvn -B -f jsp-frontend/pom.xml -DskipTests package

FROM tomcat:10.1-jdk21-temurin
RUN rm -rf /usr/local/tomcat/webapps/*
COPY --from=build /workspace/jsp-frontend/target/book2me-jsp-frontend.war /usr/local/tomcat/webapps/ROOT.war

EXPOSE 8080
CMD ["catalina.sh", "run"]
