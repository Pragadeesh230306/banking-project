import { useNavigate, useLocation } from "react-router-dom";
import API from "../api/api";

const navStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@400;500&display=swap');

  .navbar {
    position: fixed;
    top: 0; left: 0; right: 0;
    height: 60px;
    background: rgba(10,12,16,0.95);
    border-bottom: 1px solid rgba(255,255,255,0.07);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 28px;
    z-index: 100;
    backdrop-filter: blur(20px);
  }

  .navbar-logo {
    font-family: 'Playfair Display', serif;
    font-size: 18px;
    font-weight: 700;
    color: #e8f0e9;
    display: flex;
    align-items: center;
    gap: 8px;
    text-decoration: none;
  }

  .navbar-logo-dot {
    width: 7px;
    height: 7px;
    background: #3ddc84;
    border-radius: 50%;
  }

  .navbar-links {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .nav-link {
    padding: 7px 14px;
    border-radius: 8px;
    background: none;
    border: none;
    color: rgba(255,255,255,0.45);
    font-family: 'DM Sans', sans-serif;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    text-decoration: none;
    display: inline-block;
  }

  .nav-link:hover { color: rgba(255,255,255,0.85); background: rgba(255,255,255,0.05); }
  .nav-link.active { color: #3ddc84; background: rgba(61,220,132,0.08); }

  .nav-logout {
    padding: 7px 14px;
    background: rgba(255,60,60,0.1);
    border: 1px solid rgba(255,60,60,0.2);
    border-radius: 8px;
    color: #ff6060;
    font-family: 'DM Sans', sans-serif;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
    margin-left: 8px;
  }

  .nav-logout:hover { background: rgba(255,60,60,0.2); }

  .nav-user {
    font-size: 12px;
    color: rgba(255,255,255,0.3);
    margin-right: 12px;
  }

  .nav-user strong { color: rgba(255,255,255,0.6); }
`;

const CUSTOMER_LINKS = [
  { path: "/dashboard", label: "Dashboard" },
  { path: "/myaccount", label: "Account" },
  { path: "/addbeneficiary", label: "Beneficiaries" },
  { path: "/transfer", label: "Transfer" },
  { path: "/ministatement", label: "Statement" },
  { path: "/loans", label: "Loans" },
];

const ADMIN_LINKS = [
  { path: "/admin", label: "Admin Panel" },
];

export default function Navbar() {
  const nav = useNavigate();
  const loc = useLocation();
  const role = localStorage.getItem("role");
  const name = localStorage.getItem("name");
  const links = role === "EMPLOYEE" ? ADMIN_LINKS : CUSTOMER_LINKS;

  const logout = async () => {
    try { await API.post("/logout"); } catch {}
    localStorage.clear();
    nav("/");
  };

  return (
    <>
      <style>{navStyles}</style>
      <nav className="navbar">
        <div className="navbar-logo">
          <div className="navbar-logo-dot" />
          NexBank
        </div>
        <div className="navbar-links">
          {links.map(l => (
            <button key={l.path}
              className={`nav-link${loc.pathname === l.path ? " active" : ""}`}
              onClick={() => nav(l.path)}>
              {l.label}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center" }}>
          {name && <span className="nav-user">Hi, <strong>{name}</strong></span>}
          <button className="nav-logout" onClick={logout}>Logout</button>
        </div>
      </nav>
    </>
  );
}
