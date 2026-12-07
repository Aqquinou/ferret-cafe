# ---- Construcción ----
FROM maven:3.10.2-eclipse-temurin-25-alpine AS build
WORKDIR /app
COPY pom.xml ./
COPY src ./src
RUN mvn -B -q -DskipTests package

# ---- Ejecución ----
FROM eclipse-temurin:25-jre-alpine
WORKDIR /app
RUN addgroup -S ferret && adduser -S -G ferret ferret
COPY --from=build /app/target/*.jar /app/app.jar
USER ferret
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
