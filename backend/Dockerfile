FROM maven:3.9.11-eclipse-temurin-21 AS build

WORKDIR /build
COPY pom.xml ./
COPY src ./src
RUN mvn -B -DskipTests -Dmaven.wagon.http.retryHandler.count=5 package

FROM quay.io/wildfly/wildfly:41.0.1.Final-jdk21

USER root
RUN mkdir -p /opt/jboss/wildfly/modules/org/postgresql/main
COPY --from=build /root/.m2/repository/org/postgresql/postgresql/42.7.4/postgresql-42.7.4.jar /opt/jboss/wildfly/modules/org/postgresql/main/postgresql.jar
COPY docker/postgresql-module.xml /opt/jboss/wildfly/modules/org/postgresql/main/module.xml
COPY docker/configure-datasource.cli /opt/jboss/wildfly/configure-datasource.cli
RUN /opt/jboss/wildfly/bin/jboss-cli.sh --file=/opt/jboss/wildfly/configure-datasource.cli
COPY --from=build /build/target/casak-auto-api.war /opt/jboss/wildfly/standalone/deployments/casak-auto-api.war
RUN chown -R jboss:root /opt/jboss/wildfly

USER jboss
EXPOSE 8080
CMD ["/opt/jboss/wildfly/bin/standalone.sh", "-b", "0.0.0.0", "-bmanagement", "0.0.0.0"]
