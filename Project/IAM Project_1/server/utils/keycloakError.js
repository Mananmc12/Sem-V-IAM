function mapKeycloakError(error) {
  // Default
  let status = 500;
  let data = {};
  let message = error?.message || "Unknown error";

  if (error && typeof error === "object") {
    if (error.response && typeof error.response === "object") {
      status = error.response.status || status;
      data = error.response.data || {};
      // Prefer structured error messages from Keycloak
      if (data.error_description) message = data.error_description;
      else if (data.error) message = data.error;
      else if (error.message) message = error.message;
    } else if (error.code === "ECONNREFUSED") {
      status = 503;
      message = "Cannot connect to Keycloak server";
    }
  }

  // Normalize status for common cases
  if (status >= 400 && status < 600) {
    // leave as-is
  } else {
    status = 500;
  }

  return {
    status,
    body: {
      success: false,
      error: message,
      details: data,
    },
  };
}

module.exports = { mapKeycloakError };
