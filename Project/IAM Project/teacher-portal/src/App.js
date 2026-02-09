import React from "react";
import { useKeycloak } from "@react-keycloak/web";
import "./App.css";

function App() {
  const { keycloak, initialized } = useKeycloak();
  const [initError, setInitError] = React.useState(null);
  const [timeoutReached, setTimeoutReached] = React.useState(false);

  // Set timeout for initialization (15 seconds - increased for slower connections)
  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (!initialized) {
        setTimeoutReached(true);
        // Check if Keycloak is accessible
        fetch("http://localhost:8080/realms/college-iam")
          .then((response) => {
            if (response.ok) {
              setInitError(
                "Keycloak is running but initialization failed. Check browser console (F12) for details."
              );
            } else if (response.status === 404) {
              setInitError(
                "Realm 'college-iam' not found. Please create it in Keycloak admin console."
              );
            } else {
              setInitError(
                `Keycloak returned error ${response.status}. Check Keycloak configuration.`
              );
            }
          })
          .catch(() => {
            setInitError(
              "Cannot connect to Keycloak at http://localhost:8080. Make sure Keycloak is running (docker-compose up -d)."
            );
          });
      }
    }, 15000); // Increased to 15 seconds

    return () => clearTimeout(timer);
  }, [initialized]);

  // Listen for Keycloak errors
  React.useEffect(() => {
    const handleError = (event) => {
      if (event && event.error) {
        setInitError(`Keycloak error: ${event.error}`);
      } else if (event && typeof event === "string") {
        setInitError(`Keycloak error: ${event}`);
      } else if (event) {
        setInitError(`Keycloak error: ${JSON.stringify(event)}`);
      }
    };

    if (keycloak) {
      keycloak.onAuthError = handleError;
      keycloak.onAuthLogout = handleError;
    }
  }, [keycloak]);

  if (!initialized) {
    return (
      <div className="App">
        <div className="loading">
          {timeoutReached || initError ? (
            <div
              style={{ textAlign: "center", color: "white", padding: "20px" }}
            >
              <h2>⚠️ Connection Issue</h2>
              <p>{initError || "Keycloak is not responding"}</p>
              <p style={{ marginTop: "20px", fontSize: "14px" }}>
                Please ensure:
                <br />• Keycloak is running at http://localhost:8080
                <br />• The realm "college-iam" exists
                <br />• The client "teacher-portal" is configured
              </p>
              <button
                onClick={() => window.location.reload()}
                style={{
                  marginTop: "20px",
                  padding: "10px 20px",
                  fontSize: "16px",
                  cursor: "pointer",
                }}
              >
                Retry
              </button>
            </div>
          ) : (
            <div>
              <div>Loading...</div>
              <div style={{ marginTop: "10px", fontSize: "14px" }}>
                Connecting to Keycloak...
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (!keycloak.authenticated) {
    return (
      <div className="App">
        <div className="login-container">
          <h1>Teacher Portal</h1>
          <p>Please login to access the teacher portal</p>
          <button onClick={() => keycloak.login()} className="login-btn">
            Login with Keycloak
          </button>
        </div>
      </div>
    );
  }

  const username =
    keycloak.tokenParsed?.preferred_username ||
    keycloak.tokenParsed?.email ||
    "User";
  const hasRole = (r) => keycloak.hasRealmRole(r);
  const roles = keycloak.tokenParsed?.realm_access?.roles || [];

  return (
    <div className="App">
      <div className="container">
        <header>
          <h1>Teacher Portal</h1>
          <button
            onClick={() =>
              keycloak.logout({ redirectUri: window.location.origin })
            }
            className="logout-btn"
          >
            Logout
          </button>
        </header>

        <div className="welcome-section">
          <h2>Welcome, {username}!</h2>
          <div className="user-info">
            <p>
              <strong>Email:</strong> {keycloak.tokenParsed?.email || "N/A"}
            </p>
            <p>
              <strong>Roles:</strong> {roles.join(", ") || "None"}
            </p>
          </div>
        </div>

        {hasRole("teacher") ? (
          <div className="content-section">
            <h3>Teacher Dashboard</h3>
            <div className="card">
              <h4>👨‍🏫 My Classes</h4>
              <p>
                Manage your classes, view student rosters, and track attendance.
              </p>
            </div>
            <div className="card">
              <h4>📝 Grade Assignments</h4>
              <p>Review and grade student submissions and assignments.</p>
            </div>
            <div className="card">
              <h4>📊 Analytics</h4>
              <p>
                View class performance analytics and student progress reports.
              </p>
            </div>
            <div className="card">
              <h4>💬 Communication</h4>
              <p>Send announcements and communicate with students.</p>
            </div>
          </div>
        ) : (
          <div className="warning-section">
            <p>
              ⚠️ You do not have the 'teacher' role. Please contact an
              administrator.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
