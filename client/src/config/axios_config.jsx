// axios_config.js
import axios from "axios";
import { toast } from "react-hot-toast";

const CSRF_STORAGE_KEY = "csrf_token_data";
let CSRF_TOKEN = null;

// ---------------------------------------------------------------
// CSRF Token Management
// ---------------------------------------------------------------

// Check if stored token is still valid
const isTokenValid = () => {
  try {
    const stored = localStorage.getItem(CSRF_STORAGE_KEY);
    if (!stored) return false;

    const { token, expiresAt } = JSON.parse(stored);

    // Check if token exists and hasn't expired
    if (!token || !expiresAt) return false;

    return Date.now() < expiresAt;
  } catch (error) {
    return false;
  }
};

// Get token from localStorage
const getStoredToken = () => {
  try {
    const stored = localStorage.getItem(CSRF_STORAGE_KEY);
    if (!stored) return null;

    const { token } = JSON.parse(stored);
    return token;
  } catch (error) {
    return null;
  }
};

// Store token with expiry time
const storeToken = (token, expiryMinutes = 60) => {
  try {
    const expiresAt = Date.now() + expiryMinutes * 60 * 1000; // Convert to milliseconds
    const data = {
      token,
      expiresAt,
    };
    localStorage.setItem(CSRF_STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Error storing token:", error);
  }
};

// Clear stored token
const clearStoredToken = () => {
  localStorage.removeItem(CSRF_STORAGE_KEY);
};

// Fetch new token from server
const fetchNewToken = async () => {
  try {
    const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/auth/user/get_csrf`, {
      credentials: "include",
    });

    if (!res.ok) {
      throw new Error("Failed to fetch CSRF token");
    }

    const data = await res.json();

    if (!data.token) {
      throw new Error("No token in response");
    }

    // Store token with 60 minute expiry (match your cookie maxAge)
    storeToken(data.token, 60);

    return data.token;
  } catch (error) {
    throw error;
  }
};

// Main function to get valid CSRF token
const loadCsrf = async () => {
  try {
    // Check if we have a valid stored token
    if (isTokenValid()) {
      CSRF_TOKEN = getStoredToken();
      return CSRF_TOKEN;
    }

    // Token is invalid/expired, fetch new one
    clearStoredToken();
    CSRF_TOKEN = await fetchNewToken();
    return CSRF_TOKEN;
  } catch (error) {
    console.error("Error loading CSRF token:", error);
    return null;
  }
};

// Initialize on load
await loadCsrf();

// ---------------------------------------------------------------
// Axios Instance
// ---------------------------------------------------------------

const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  timeout: 10000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// ---------------------------------------------------------------
// Helper: extract the most useful error message
// ---------------------------------------------------------------
function extractErrorMessage(data) {
  if (data?.validation?.message) {
    return data.validation.message;
  }

  if (data?.validation && typeof data.validation === "object") {
    const errors = [];

    for (const [field, value] of Object.entries(data.validation)) {
      if (Array.isArray(value)) {
        value.forEach((item) => {
          if (typeof item === "string") {
            errors.push(item);
          } else if (item?.message) {
            errors.push(item.message);
          }
        });
      } else if (typeof value === "string") {
        errors.push(value);
      } else if (value?.message) {
        errors.push(value.message);
      } else if (typeof value === "object") {
        errors.push(JSON.stringify(value));
      }
    }

    if (errors.length > 0) {
      return errors.join(" ");
    }
  }

  return data?.message || data?.error || "Validation failed.";
}

// ---------------------------------------------------------------
// Request Interceptor
// ---------------------------------------------------------------
api.interceptors.request.use(
  async (config) => {
    // Always check if token is still valid before request
    if (!isTokenValid()) {
      console.log("Token expired, fetching new one...");
      CSRF_TOKEN = await fetchNewToken();
    }

    if (CSRF_TOKEN) {
      config.headers["x-csrf-token"] = CSRF_TOKEN;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// ---------------------------------------------------------------
// Response Interceptor
// ---------------------------------------------------------------
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { response, request, config } = error;
    // let errorType = "error";
    let toastMessage = "Something went wrong.";

    if (response) {
      const { status, data } = response;

      console.error("Response Error:", status, data);

      // ---- CSRF token invalid/expired ----
      if (status === 403 && data?.message?.includes("CSRF")) {
        console.log("CSRF token rejected, fetching new one...");
        clearStoredToken();

        try {
          // Fetch new token
          CSRF_TOKEN = await fetchNewToken();

          // Retry original request with new token
          config.headers["x-csrf-token"] = CSRF_TOKEN;
          return api.request(config);
        } catch (fetchError) {
          toastMessage =
            "Security token refresh failed. Please reload the page.";
        }
      }
      // ---- Session expired ----
      else if (status === 401) {
        clearStoredToken(); // Clear CSRF token too
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
          toastMessage = "Session expired. Redirecting to login…";
        } else {
          toastMessage = "Please log in to continue.";
        }
      }
      // ---- Other 403 errors (Account Status or Forbidden) ----
      else if (status === 403) {
        if (data?.accountStatus) {
          sessionStorage.setItem(
            "account_status_info",
            JSON.stringify(data.accountStatus)
          );
          window.location.href = "/account-status";
          return Promise.reject(error);
        }
        // errorType = "warn";
        toastMessage = data?.message || data?.error || "Access forbidden";
      }
      // ---- Server error ----
      else if (status === 500) {
        toastMessage = "Internal server error. Please try again later.";
      }
      // ---- Validation / generic errors ----
      else {
        toastMessage = extractErrorMessage(data);
      }

      error.message = toastMessage;
    }
    // ---- Network error ----
    else if (request) {
      if (!navigator.onLine) {
        toastMessage = "No internet connection. Please check your WiFi.";
      } else {
        toastMessage = "Server is not responding. Please try again later.";
      }
    }

    // ---- Unexpected error ----
    else {
      console.error("Unexpected Error:", error.message);
      toastMessage = error.message || "Unexpected error.";
    }

    toast.error(toastMessage);
    return Promise.reject(error);
  },
);

// ---------------------------------------------------------------
// Export functions for manual token management if needed
// ---------------------------------------------------------------
export const API_URL = import.meta.env.VITE_BACKEND_URL;
export { clearStoredToken, loadCsrf };

export default api;
