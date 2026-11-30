import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Outlet } from "react-router-dom";

import "./App.css";
import api from "./services/api";
import { login, logout } from "./Store/authSlice";
import { Footer, Header, Logo } from "./components";
import { BRAND } from "./brand";

function App() {
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      const token = localStorage.getItem("token");

      // No saved token means the user is logged out.
      if (!token) {
        if (isMounted) {
          dispatch(logout());
          setLoading(false);
        }
        return;
      }

      try {
        // Verify saved JWT using the MongoDB backend.
        const response = await api.get("/auth/profile");

        if (isMounted && response.data.user) {
          dispatch(login(response.data.user));
        }
      } catch (error) {
        console.error("Session restoration failed:", error);

        // Only clear the token if the backend explicitly
        // says that the token is invalid or unauthorized.
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem("token");

          if (isMounted) {
            dispatch(logout());
          }
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-lav-50">
        <div className="text-center" role="status">
          <Logo classname="plane-bob mx-auto" width="60px" />
          <p className="mt-4 font-semibold text-mute">Loading {BRAND}...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-lav-50">
      <Header />

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

export default App;
