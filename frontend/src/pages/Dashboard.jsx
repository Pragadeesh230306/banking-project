import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import API from "../api/api";

const s = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=DM+Sans:wght@300;400;500&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }

  .dash-root {
    min-height: 100vh;
    background: #0a0c10;
    font-family: 'DM Sans', sans-serif;
    color: #e8f0e9;
    padding-top: 60px;
  }

  .dash-body {
    max-width: 960px;
    margin: 0 auto;
    padding: 40px 24px;
  }

  .dash-greeting {
    margin-bottom: 36px;
  }

  .dash-greeting h1 {
    font-family: 'Playfair Display', serif;
    font-size: 32px;
    font-weight: 700;
    color: #e8f0e9;
    margin-bottom: 6px;
  }

  .dash-greeting p {
    font-size: 14px;
    color: rgba(255,255,255,0.35);
  }

  .balance-card {
    background: linear-gradient(135deg, rgba(61,220,132,0.12), rgba(20,80,50,0.2));
    border: 1px solid rgba(61,220,132,0.2);
    border-radius: 20px;
    padding: 32px 36px;
    margin-bottom: 36px;
    position: relative;
    overflow: hidden;
  }

  .balance-card::before {
    content: '';
    position: absolute;
    top: -40px; right: -40px;
    width: 160px; height: 160px;
    background: radial-gradient(circle, rgba(61,220,132,0.1) 0%, transparent 70%);
  }

  .balance-label {
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: rgba(61,220,132,0.7);
    margin-bottom: 10px;
  }

  .balance-amount {
    font-family: 'Playfair Display', serif;
    font-size: 44px;
    font-weight: 700;
    color: #e8f0e9;
    margin-bottom: 20px;
  }

  .balance-row {
    display: flex;
    gap: 24px;
    flex-wrap: wrap;
  }

  .balance-meta {
    font-size: 12px;
    color: rgba(255,255,255,0.4);
  }

  .balance-meta strong {
    display: block;
    font-size: 14px;
    color: rgba(255,255,255,0.75);
    margin-top: 2px;
  }

  .dash-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }

  @media (max-width: 640px) {
    .dash-grid { grid-template-columns: 1fr 1fr; }
  }

  .dash-tile {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 16px;
    padding: 24px 20px;
    cursor: pointer;
    transition: all 0.2s;
    text-align: left;
  }

  .dash-tile:hover {
    background: rgba(255,255,255,0.06);
    border-color: rgba(61,220,132,0.25);
    transform: translateY(-2px);
  }

  .tile-icon {
    font-size: 28px;
    margin-bottom: 12px;
    display: block;
  }

  .tile-title {
    font-size: 14px;
    font-weight: 500;
    color: #e8f0e9;
    margin-bottom: 4px;
  }

  .tile-desc {
    font-size: 12px;
    color: rgba(255,255,255,0.3);
  }

  .loading-text {
    color: rgba(255,255,255,0.3);
    font-size: 14px;
    padding: 20px 0;
  }
`;

const TILES = [
  { icon: "🏦", title: "My Account", desc: "View balance & details", path: "/myaccount" },
  { icon: "👥", title: "Beneficiaries", desc: "Manage payees", path: "/addbeneficiary" },
  { icon: "💸", title: "Transfer", desc: "Send money securely", path: "/transfer" },
  { icon: "📄", title: "Mini Statement", desc: "Recent transactions", path: "/ministatement" },
  { icon: "🏛️", title: "Apply Loan", desc: "Request a new loan", path: "/loans" },
  { icon: "💳", title: "Pay EMI", desc: "Repay your loans", path: "/loans" },
];

export default function Dashboard() {
  const nav = useNavigate();
  const [account, setAccount] = useState(null);
  const name = localStorage.getItem("name") || "User";

  useEffect(() => {
    API.get("/account").then(r => setAccount(r.data)).catch(() => {});
  }, []);

  return (
    <>
      <style>{s}</style>
      <div className="dash-root">
        <Navbar />
        <div className="dash-body">
          <div className="dash-greeting">
            <h1>Good day, {name.split(" ")[0]} 👋</h1>
            <p>Here's your financial overview</p>
          </div>

          <div className="balance-card">
            <div className="balance-label">Total Balance</div>
            {account ? (
              <>
                <div className="balance-amount">₹ {Number(account.balance).toLocaleString("en-IN")}</div>
                <div className="balance-row">
                  <div className="balance-meta">
                    Account Number
                    <strong>{account.account_number}</strong>
                  </div>
                  <div className="balance-meta">
                    Account Type
                    <strong>{account.account_type}</strong>
                  </div>
                  <div className="balance-meta">
                    Tier
                    <strong>{account.account_tier}</strong>
                  </div>
                  <div className="balance-meta">
                    Status
                    <strong style={{ color: account.status === "ACTIVE" ? "#3ddc84" : "#ff6060" }}>
                      {account.status}
                    </strong>
                  </div>
                </div>
              </>
            ) : (
              <div className="loading-text">Loading account...</div>
            )}
          </div>

          <div className="dash-grid">
            {TILES.map(t => (
              <div key={t.title} className="dash-tile" onClick={() => nav(t.path)}>
                <span className="tile-icon">{t.icon}</span>
                <div className="tile-title">{t.title}</div>
                <div className="tile-desc">{t.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
