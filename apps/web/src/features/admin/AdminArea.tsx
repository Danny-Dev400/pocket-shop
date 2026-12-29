import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router";
import { getSession, signOut } from "../../api/adminClient";
import { ApiError } from "../../api/client";
import { LoadError } from "../../components/LoadError";
import { setAdminSession, useAdminSession } from "./adminSession";
import { SignIn } from "./SignIn";

async function checkSession() {
  setAdminSession("checking");
  try {
    await getSession();
    setAdminSession("in");
  } catch (error) {
    setAdminSession(error instanceof ApiError && error.status === 401 ? "out" : "failed");
  }
}

export function AdminArea() {
  const session = useAdminSession();

  useEffect(() => {
    void checkSession();
  }, []);

  return (
    <>
      <header className="site-header">
        <div>
          <span className="shop-name">Pocket Shop admin</span>
          {session === "in" && <AdminNav />}
        </div>
      </header>
      <main className="page">
        <div className="page-inner">
          {session === "checking" && <p role="status">Loading…</p>}
          {session === "failed" && <LoadError what="the admin pages" onRetry={checkSession} />}
          {(session === "out" || session === "expired") && <SignIn expired={session === "expired"} />}
          {(session === "in" || session === "expired") && (
            <div hidden={session === "expired"}>
              <Outlet />
            </div>
          )}
        </div>
      </main>
    </>
  );
}

function AdminNav() {
  const [failed, setFailed] = useState(false);

  async function leave() {
    setFailed(false);
    try {
      await signOut();
    } catch (error) {
      // A session that had already ended is signed out too. Otherwise it may still be open: say so.
      if (!(error instanceof ApiError && error.status === 401)) return setFailed(true);
    }
    setAdminSession("out");
  }

  return (
    <nav className="admin-nav" aria-label="Admin">
      <NavLink to="/admin" end>
        Products
      </NavLink>
      <NavLink to="/admin/orders">Orders</NavLink>
      <button type="button" className="text-button" onClick={leave}>
        Sign out
      </button>
      {failed && <span role="alert">Could not sign out. Try again.</span>}
    </nav>
  );
}
