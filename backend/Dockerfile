FROM maven:3.9-eclipse-temurin-21 AS build

WORKDIR /workspace
COPY pom.xml .
RUN mvn -B -DskipTests dependency:go-offline
COPY src ./src
RUN mvn -B -DskipTests clean package

FROM eclipse-temurin:21-jre

RUN useradd --system --create-home --uid 10001 finsight
WORKDIR /app
COPY --from=build /workspace/target/finsight-backend-1.0.0.jar /app/finsight.jar

ENV SPRING_PROFILES_ACTIVE=prod
EXPOSE 8080
USER finsight

ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "/app/finsight.jar"]
