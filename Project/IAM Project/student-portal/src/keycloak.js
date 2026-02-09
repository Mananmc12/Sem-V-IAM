import Keycloak from "keycloak-js";

const keycloak = new Keycloak({
  url: "http://localhost:8080",
  realm: "college-iam",
  clientId: "student-portal",
});

// Note: ReactKeycloakProvider will handle initialization
// Don't call keycloak.init() here to avoid conflicts

export default keycloak;
