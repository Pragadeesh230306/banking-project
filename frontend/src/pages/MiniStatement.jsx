import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../api/api";

const s = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@300;400;500&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  .page-root { min-height: 100vh; background: #0a0c10; font-family: 'DM Sans', sans-serif; color: #e8f0e9; padding-top: 60px; }
  .page-body { max-width: 700px; margin: 0 auto; padding: 40px 24px; }
  .page-title { font-family: 'Playfair Display', serif; font-size: 28px; font-weight: 700; margin-bottom: 6px; }
  .page-sub { font-size: 13px; color: rgba(255,255,255,0.3); margin-bottom: 32px; }

  .txn-list { display: flex; flex-direction: column; gap: 10px; }

  .txn-card {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px;
    padding: 16px 20px;
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 8px;
    align-items: center;
    transition: border-color 0.2s;
  }

  .txn-card:hover { border-color: rgba(255,255,255,0.12); }
  .txn-card.credit { border-left: 3px solid rgba(61,220,132,0.5); }
  .txn-card.debit { border-left: 3px solid rgba(255,96,96,0.5); }

  .txn-mode {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    color: rgba(255,255,255,0.4);
    margin-bottom: 4px;
  }

  .txn-accounts {
    font-size: 13px;
    color: rgba(255,255,255,0.6);
  }

  .txn-accounts span { color: rgba(255,255,255,0.3); margin: 0 6px; }

  .txn-date {
    font-size: 11px;
    color: rgba(255,255,255,0.25);
    margin-top: 4px;
  }

  .txn-amount {
    font-family: 'Playfair Display', serif;
    font-size: 20px;
    font-weight: 700;
    text-align: right;
  }

  .txn-amount.credit { color: #3ddc84; }
  .txn-amount.debit { color: #ff6060; }

  .txn-charge {
    font-size: 11px;
    color: rgba(255,255,255,0.25);
    text-align: right;
    margin-top: 3px;
  }

  .loading-state { color: rgba(255,255,255,0.3); text-align: center; padding: 60px 20px; font-size: 14px; }
  .empty-state { color: rgba(255,255,255,0.25); font-size: 13px; text-align: center; padding: 40px 20px; }
`;

export default function MiniStatement() {
  const [transactions, setTransactions] = useState([]);
  const [accNo, setAccNo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const accRes = await API.get("/account");
        const no = accRes.data.account_number;
        setAccNo(no);
        const txRes = await API.get(`/mini-statement/${no}`);
        setTransactions(txRes.data);
      } catch (e) {
        alert(e.response?.data?.error || "Failed to load");
      } finally { setLoading(false); }
    };
    load();
  }, []);

  const formatDate = (dt) => {
    try {
      return new Date(dt).toLocaleString("en-IN", {
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit"
      });
    } catch { return dt; }
  };

  return (
    <>
      <style>{s}</style>
      <div className="page-root">
        <Navbar />
        <div className="page-body">
          <h1 className="page-title">Mini Statement</h1>
          <p className="page-sub">Last 20 transactions for {accNo || "..."}</p>

          {loading ? (
            <div className="loading-state">Loading transactions...</div>
          ) : transactions.length === 0 ? (
            <div className="empty-state">No transactions yet.</div>
          ) : (
            <div className="txn-list">
              {transactions.map(tx => {
                const isCredit = tx.to_account === accNo;
                const cls = isCredit ? "credit" : "debit";
                return (
                  <div key={tx.id} className={`txn-card ${cls}`}>
                    <div>
                      <div className="txn-mode">{tx.mode}</div>
                      <div className="txn-accounts">
                        {tx.from_account}<span>→</span>{tx.to_account}
                      </div>
                      <div className="txn-date">{formatDate(tx.created_at)}</div>
                    </div>
                    <div>
                      <div className={`txn-amount ${cls}`}>
                        {isCredit ? "+" : "−"}₹{Number(tx.amount).toLocaleString("en-IN")}
                      </div>
                      {tx.charge > 0 && <div className="txn-charge">+₹{tx.charge} charge</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
