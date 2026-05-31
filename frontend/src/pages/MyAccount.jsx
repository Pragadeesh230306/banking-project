import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../api/api";

const s = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@300;400;500&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }

  .page-root {
    min-height: 100vh;
    background: #0a0c10;
    font-family: 'DM Sans', sans-serif;
    color: #e8f0e9;
    padding-top: 60px;
  }

  .page-body {
    max-width: 600px;
    margin: 0 auto;
    padding: 40px 24px;
  }

  .page-title {
    font-family: 'Playfair Display', serif;
    font-size: 28px;
    font-weight: 700;
    margin-bottom: 6px;
  }

  .page-sub {
    font-size: 13px;
    color: rgba(255,255,255,0.3);
    margin-bottom: 32px;
  }

  .acc-card {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 20px;
    overflow: hidden;
  }

  .acc-header {
    background: linear-gradient(135deg, rgba(61,220,132,0.12), rgba(10,40,80,0.3));
    padding: 28px 28px 24px;
    border-bottom: 1px solid rgba(255,255,255,0.07);
  }

  .acc-balance-label {
    font-size: 11px;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: rgba(61,220,132,0.7);
    margin-bottom: 8px;
  }

  .acc-balance {
    font-family: 'Playfair Display', serif;
    font-size: 42px;
    font-weight: 700;
    color: #e8f0e9;
  }

  .acc-rows {
    padding: 8px 0;
  }

  .acc-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 14px 28px;
    border-bottom: 1px solid rgba(255,255,255,0.04);
  }

  .acc-row:last-child { border-bottom: none; }

  .acc-key {
    font-size: 12px;
    color: rgba(255,255,255,0.35);
    letter-spacing: 0.5px;
  }

  .acc-val {
    font-size: 14px;
    color: #e8f0e9;
    font-weight: 500;
  }

  .status-active { color: #3ddc84; }
  .status-inactive { color: #ff6060; }

  .tier-badge {
    padding: 3px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.5px;
  }

  .tier-SILVER { background: rgba(180,180,180,0.15); color: #c0c0c0; }
  .tier-GOLD { background: rgba(255,200,0,0.12); color: #ffc800; }
  .tier-PLATINUM { background: rgba(140,180,255,0.12); color: #8cb4ff; }
  .tier-DIAMOND { background: rgba(140,255,240,0.12); color: #50e8d0; }

  .refresh-btn {
    display: block;
    width: calc(100% - 56px);
    margin: 16px 28px 20px;
    padding: 13px;
    background: rgba(61,220,132,0.08);
    border: 1px solid rgba(61,220,132,0.2);
    border-radius: 10px;
    color: #3ddc84;
    font-family: 'DM Sans', sans-serif;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s;
  }

  .refresh-btn:hover { background: rgba(61,220,132,0.15); }

  .loading-state {
    color: rgba(255,255,255,0.3);
    text-align: center;
    padding: 60px 20px;
    font-size: 14px;
  }
`;

export default function MyAccount() {
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (refresh = false) => {
    if (refresh) setRefreshing(true);
    try {
      const res = await API.get("/account");
      setAccount(res.data);
    } catch (e) {
      alert(e.response?.data?.error || "Failed to load account");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <>
      <style>{s}</style>
      <div className="page-root">
        <Navbar />
        <div className="page-body">
          <h1 className="page-title">My Account</h1>
          <p className="page-sub">Your account details & balance</p>

          {loading ? (
            <div className="loading-state">Loading account details...</div>
          ) : account ? (
            <div className="acc-card">
              <div className="acc-header">
                <div className="acc-balance-label">Available Balance</div>
                <div className="acc-balance">₹ {Number(account.balance).toLocaleString("en-IN")}</div>
              </div>
              <div className="acc-rows">
                <div className="acc-row">
                  <span className="acc-key">Account Holder</span>
                  <span className="acc-val">{account.name}</span>
                </div>
                <div className="acc-row">
                  <span className="acc-key">Account Number</span>
                  <span className="acc-val" style={{ fontFamily: "monospace", letterSpacing: "1px" }}>
                    {account.account_number}
                  </span>
                </div>
                <div className="acc-row">
                  <span className="acc-key">Account Type</span>
                  <span className="acc-val">{account.account_type}</span>
                </div>
                <div className="acc-row">
                  <span className="acc-key">Tier</span>
                  <span className={`tier-badge tier-${account.account_tier}`}>{account.account_tier}</span>
                </div>
                <div className="acc-row">
                  <span className="acc-key">Status</span>
                  <span className={`acc-val ${account.status === "ACTIVE" ? "status-active" : "status-inactive"}`}>
                    ● {account.status}
                  </span>
                </div>
                <div className="acc-row">
                  <span className="acc-key">Email</span>
                  <span className="acc-val">{account.email}</span>
                </div>
              </div>
              <button className="refresh-btn" onClick={() => load(true)}>
                {refreshing ? "Refreshing..." : "🔄 Refresh Balance"}
              </button>
            </div>
          ) : (
            <div className="loading-state">No account found. Please contact admin.</div>
          )}
        </div>
      </div>
    </>
  );
}
