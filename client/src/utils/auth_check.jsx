import { Navigate, Outlet, useOutletContext } from "react-router-dom";
import api, { loadCsrf } from "../config/axios_config";

import { useEffect, useState } from "react";
import LoadingScreen from "../components/LoadingScreen.jsx";

export function Protected_User() {
  const [auth_status, setAuth_status] = useState(null); // null = loading, false = unauth, true = auth
  const [user, setUser] = useState(null); // User Data
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function reqapi() {
      try {
        await loadCsrf();
        const res = await api.get("/api/auth/check/general");

        if (res.data.success && res.data.auth) {
          setAuth_status(true);
          setUser(res.data.userData);
        } else {
          setAuth_status(false);
        }
      } catch (error) {
        if (error.response?.data?.accountStatus) return; // interceptor handles
        setAuth_status(false);
      } finally {
        setLoading(false);
      }
    }
    reqapi();
  }, []);

  if (loading) return <LoadingScreen />;

  return (
    <>{auth_status ? <Outlet context={user} /> : <Navigate to="/login" />}</>
  );
}

export function Protected_Admin() {
  const [auth_status, setAuth_status] = useState(null); // null = loading, false = unauth, true = auth
  const [user, setUser] = useState(null); // User Data
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function reqapi() {
      try {
        await loadCsrf();
        const res = await api.get("/api/auth/check/admin");
        if (res.data.success && res.data.auth) {
          setAuth_status(true);
          setUser(res.data.userData);
        } else {
          setAuth_status(false);
        }
      } catch (error) {
        if (error.response?.data?.accountStatus) return; // interceptor handles
        setAuth_status(false);
      } finally {
        setLoading(false);
      }
    }
    reqapi();
  }, []);

  if (loading) return <LoadingScreen />;

  return (
    <>{auth_status ? <Outlet context={user} /> : <Navigate to="/login" />}</>
  );
}

export function AdminOnly() {
  const user = useOutletContext();
  if (user?.role !== "admin") {
    return <Navigate to="/dashboard/client" replace />;
  }
  return <Outlet context={user} />;
}

export function ClientOnly() {
  const user = useOutletContext();
  if (user?.role !== "affiliate") {
    return <Navigate to="/dashboard/admin" replace />;
  }
  return <Outlet context={user} />;
}

export function Public_Route() {
  const [auth_status, setAuth_status] = useState(null); // null = loading, false = unauth, true = auth
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function reqapi() {
      try {
        await loadCsrf();
        const res = await api.get("/api/auth/check/general");
        if (res.data.success && res.data.auth) {
          setAuth_status(true);
        } else {
          setAuth_status(false);
        }
      } catch (error) {
        if (error.response?.data?.accountStatus) return; // interceptor handles
        setAuth_status(false);
      } finally {
        setLoading(false);
      }
    }
    reqapi();
  }, []);

  if (loading) return <LoadingScreen />;

  return <>{auth_status ? <Navigate to="/dashboard" /> : <Outlet />}</>;
}
