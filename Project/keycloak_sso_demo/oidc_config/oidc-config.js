import { Issuer, generators } from "openid-client";
export const KEYCLOAK_URL = "http://localhost:8080";
export const REALM = "demo-realm";
let oidcIssuer = null;
async function getIssuer() {
  if (!oidcIssuer) {
    try {
      // Use the correct discovery URL format for Keycloak
      const discoveryUrl = `${KEYCLOAK_URL}/realms/${REALM}`;
      console.log("Discovering OIDC configuration from:", discoveryUrl);
      oidcIssuer = await Issuer.discover(discoveryUrl);
      console.log(
        "Successfully discovered OIDC issuer:",
        oidcIssuer.metadata.issuer
      );
    } catch (error) {
      console.error("Failed to discover Keycloak issuer:", error.message);
      console.error("Make sure Keycloak is running at", KEYCLOAK_URL);
      console.error("And the realm '", REALM, "' exists");
      throw new Error(
        `Keycloak server not accessible at ${KEYCLOAK_URL}/realms/${REALM}. Please start Keycloak and import the realm first.`
      );
    }
  }
  return oidcIssuer;
}
w;
export async function createClient(clientId, redirectUri) {
  const issuer = await getIssuer();
  console.log(`Creating OIDC client for: ${clientId}`);
  console.log(`Redirect URI: ${redirectUri}`);
  const client = new issuer.Client({
    client_id: clientId,
    redirect_uris: [redirectUri],
    response_types: ["code"],
    token_endpoint_auth_method: "none",
  });
  const code_verifier = generators.codeVerifier();
  const code_challenge = generators.codeChallenge(code_verifier);
  console.log(`OIDC client created successfully for: ${clientId}`);
  return { client, code_verifier, code_challenge };
}
