import { createClient } from "../oidc_config/oidc-config.js";

let clientData = null;

export async function getClient() {
  if (!clientData) {
    clientData = await createClient(
      "app-a",
      "http://localhost:3001/callback"
    );
  }
  return clientData;
}

// For backward compatibility, export individual properties
export async function getClientData() {
  const data = await getClient();
  return {
    client: data.client,
    code_verifier: data.code_verifier,
    code_challenge: data.code_challenge
  };
}
