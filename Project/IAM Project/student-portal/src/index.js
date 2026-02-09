import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { ReactKeycloakProvider } from "@react-keycloak/web";
import keycloak from "./keycloak";
import "./index.css";

const eventLogger = (event, error) => {
  // Safely log events - handle undefined/null cases
  if (event === undefined || event === null) {
    if (error) {
      console.error("Keycloak event error:", error);
    } else {
      console.log("Keycloak event: undefined/null");
    }
    return;
  }

  // Handle specific error events
  if (typeof event === "string" && event === "onInitError") {
    console.error("❌ Keycloak initialization failed!");
    console.error("Possible causes:");
    console.error("  1. Keycloak is not running at http://localhost:8080");
    console.error("  2. Realm 'college-iam' does not exist");
    console.error(
      "  3. Client 'student-portal' does not exist or is misconfigured"
    );
    console.error("  4. Check browser console for network errors");
    if (error) {
      console.error("Error details:", error);
    }
    return;
  }

  console.log("onKeycloakEvent", event, error);

  if (error) {
    console.error("Keycloak error:", error);
  }

  // Handle cases where event might have different structure
  if (event && typeof event === "object") {
    if (event.type) {
      console.log("Keycloak event type:", event.type);
    }
    if (event.error) {
      console.error("Keycloak event error:", event.error);
    }
  } else if (typeof event === "string") {
    console.log("Keycloak event message:", event);
  }
};

const tokenLogger = (tokens) => {
  console.log("onKeycloakTokens", tokens);
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <ReactKeycloakProvider
    authClient={keycloak}
    onEvent={eventLogger}
    onTokens={tokenLogger}
    initOptions={{
      onLoad: "check-sso",
      checkLoginIframe: false,
      pkceMethod: "S256",
    }}
  >
    <App />
  </ReactKeycloakProvider>
);
