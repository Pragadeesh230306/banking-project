import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../api/api";

const s = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@300;400;500&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  .page-root { min-height: 100vh; background: #0a0c10; font-family: 'DM Sans', sans-serif; color: #e8f0e9; padding-top: 60px; }
  .page-body { max-width: 1100px; margin: 0 auto; padding: 36px 24px; }
  .page-title { font-family: 'Playfair Display', serif; font-size: 28px; font-weight: 700; margin-bottom: 6px; }
  .page-sub { font-size: 13px; color: rgba(255,255,255,0.3); margin-bottom: 28px; }
  .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 32px; }
  @media (max-width: 640px) { .stats-grid { grid-template-columns: 1fr 1fr; } }
  .stat-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 14px; padding: 20px; }
  .stat-label { font-size: 11px; letter-spacing: 1.2px; text-transform: uppercase; color: rgba(255,255,255,0.3); margin-bottom: 8px; }
  .stat-value { font-family: 'Playfair Display', serif; font-size: 32px; font-weight: 700; color: #e8f0e9; }
  .stat-value.accent { color: #3ddc84; }
  .stat-value.warn { color: #ffc800; }
  .tabs { display: flex; gap: 4px; background: rgba(255,255,255,0.03); border-radius: 11px; padding: 4px; margin-bottom: 24px; flex-wrap: wrap; }
  .tab-btn { flex: 1; min-width: 90px; padding: 9px 10px; background: none; border: none; color: rgba(255,255,255,0.4); font-family: 'DM Sans', sans-serif; font-size: 12px; font-weight: 500; cursor: pointer; border-radius: 8px; transition: all 0.2s; white-space: nowrap; }
  .tab-btn:hover { color: rgba(255,255,255,0.7); }
  .tab-btn.active { background: rgba(61,220,132,0.1); color: #3ddc84; }
  .table-wrap { background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; overflow: hidden; overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  thead tr { background: rgba(255,255,255,0.04); }
  th { padding: 12px 16px; text-align: left; font-size: 11px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; color: rgba(255,255,255,0.35); white-space: nowrap; }
  td { padding: 12px 16px; font-size: 13px; color: rgba(255,255,255,0.7); border-top: 1px solid rgba(255,255,255,0.04); vertical-align: middle; }
  tr:hover td { background: rgba(255,255,255,0.02); }
  .badge { padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; }
  .badge-pending { background: rgba(255,200,0,0.12); color: #ffc800; }
  .badge-active { background: rgba(61,220,132,0.12); color: #3ddc84; }
  .badge-rejected { background: rgba(255,80,80,0.1); color: #ff6060; }
  .badge-closed { background: rgba(255,255,255,0.07); color: rgba(255,255,255,0.4); }
  .tier-badge { padding: 2px 8px; border-radius: 20px; font-size: 11px; font-weight: 600; }
  .tier-SILVER { background: rgba(180,180,180,0.12); color: #c0c0c0; }
  .tier-GOLD { background: rgba(255,200,0,0.1); color: #ffc800; }
  .tier-PLATINUM { background: rgba(140,180,255,0.1); color: #8cb4ff; }
  .tier-DIAMOND { background: rgba(140,255,240,0.1); color: #50e8d0; }
  .act-approve { padding: 5px 12px; background: rgba(61,220,132,0.1); border: 1px solid rgba(61,220,132,0.25); border-radius: 7px; color: #3ddc84; font-family: 'DM Sans', sans-serif; font-size: 12px; cursor: pointer; transition: all 0.2s; margin-right: 6px; }
  .act-approve:hover { background: rgba(61,220,132,0.2); }
  .act-reject { padding: 5px 12px; background: rgba(255,80,80,0.08); border: 1px solid rgba(255,80,80,0.2); border-radius: 7px; color: #ff6060; font-family: 'DM Sans', sans-serif; font-size: 12px; cursor: pointer; transition: all 0.2s; }
  .act-reject:hover { background: rgba(255,80,80,0.15); }
  .penalty-btn { padding: 10px 24px; background: rgba(255,80,80,0.1); border: 1px solid rgba(255,80,80,0.25); border-radius: 9px; color: #ff6060; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s; margin-bottom: 18px; }
  .penalty-btn:hover { background: rgba(255,80,80,0.18); }
  .empty-state { color: rgba(255,255,255,0.25); font-size: 13px; text-align: center; padding: 40px; }
  .loading-state { color: rgba(255,255,255,0.3); text-align: center; padding: 40px; font-size: 14px; }
  .monospace { font-family: monospace; font-size: 12px; letter-spacing: 0.5px; }
  .msg { padding: 11px 16px; border-radius: 8px; font-size: 13px; text-align: center; margin-bottom: 16px; }
  .msg.s { background: rgba(61,220,132,0.1); color: #3ddc84; border: 1px solid rgba(61,220,132,0.2); }
  .msg.e { background: rgba(255,80,80,0.1); color: #ff6060; border: 1px solid rgba(255,80,80,0.2); }
  .adj-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
  @media (max-width: 720px) { .adj-grid { grid-template-columns: 1fr; } }
  .adj-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 24px; }
  .adj-card-title { font-size: 14px; font-weight: 600; color: #e8f0e9; margin-bottom: 18px; display: flex; align-items: center; gap: 8px; }
  .f-field { margin-bottom: 14px; }
  .f-label { display: block; font-size: 11px; font-weight: 500; letter-spacing: 1.2px; text-transform: uppercase; color: rgba(255,255,255,0.35); margin-bottom: 6px; }
  .f-input { width: 100%; padding: 11px 13px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.09); border-radius: 9px; color: #e8f0e9; font-family: 'DM Sans', sans-serif; font-size: 13px; outline: none; transition: border-color 0.2s; }
  .f-input:focus { border-color: rgba(61,220,132,0.4); }
  .f-input::placeholder { color: rgba(255,255,255,0.2); }
  .f-select { width: 100%; padding: 11px 13px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.09); border-radius: 9px; color: #e8f0e9; font-family: 'DM Sans', sans-serif; font-size: 13px; outline: none; }
  .f-select option { background: #1a1c22; }
  .lookup-btn { width: 100%; padding: 11px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 9px; color: rgba(255,255,255,0.7); font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500; cursor: pointer; transition: all 0.2s; margin-top: 4px; }
  .lookup-btn:hover { background: rgba(255,255,255,0.1); }
  .lookup-btn:disabled { opacity: 0.45; cursor: not-allowed; }
  .acc-preview { background: rgba(61,220,132,0.06); border: 1px solid rgba(61,220,132,0.18); border-radius: 10px; padding: 14px 16px; margin-bottom: 14px; }
  .acc-preview-name { font-size: 15px; font-weight: 600; color: #e8f0e9; margin-bottom: 4px; }
  .acc-preview-meta { font-size: 12px; color: rgba(255,255,255,0.4); display: flex; gap: 16px; flex-wrap: wrap; }
  .acc-preview-bal { font-family: 'Playfair Display', serif; font-size: 22px; font-weight: 700; color: #3ddc84; margin-top: 8px; }
  .action-toggle { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 14px; }
  .action-opt { padding: 10px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.03); color: rgba(255,255,255,0.4); font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500; cursor: pointer; text-align: center; transition: all 0.2s; }
  .action-opt.credit.selected { background: rgba(61,220,132,0.12); border-color: rgba(61,220,132,0.35); color: #3ddc84; }
  .action-opt.debit.selected { background: rgba(255,80,80,0.1); border-color: rgba(255,80,80,0.3); color: #ff6060; }
  .submit-btn { width: 100%; padding: 13px; border: none; border-radius: 9px; font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 600; cursor: pointer; transition: opacity 0.2s; margin-top: 4px; }
  .submit-btn.credit { background: linear-gradient(135deg, #3ddc84, #2ab56c); color: #0a0c10; }
  .submit-btn.debit { background: linear-gradient(135deg, #ff5f5f, #cc3333); color: #fff; }
  .submit-btn:hover { opacity: 0.88; }
  .submit-btn:disabled { opacity: 0.45; cursor: not-allowed; }
  .history-item { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 9px; margin-bottom: 8px; }
  .history-acc { font-family: monospace; font-size: 12px; color: rgba(255,255,255,0.5); }
  .history-note { font-size: 12px; color: rgba(255,255,255,0.4); margin-top: 2px; }
  .history-amt { font-family: 'Playfair Display', serif; font-size: 16px; font-weight: 700; }
  .history-amt.credit { color: #3ddc84; }
  .history-amt.debit { color: #ff6060; }
`;

export default function AdminPanel() {
  const [tab, setTab] = useState("users");
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loans, setLoans] = useState([]);
  const [txns, setTxns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  // Adjust Balance state
  const [adjAccNo, setAdjAccNo] = useState("");
  const [adjPreview, setAdjPreview] = useState(null);
  const [adjLookupLoading, setAdjLookupLoading] = useState(false);
  const [adjAction, setAdjAction] = useState("CREDIT");
  const [adjAmount, setAdjAmount] = useState("");
  const [adjNote, setAdjNote] = useState("");
  const [adjLoading, setAdjLoading] = useState(false);
  const [adjMsg, setAdjMsg] = useState(null);
  const [adjHistory, setAdjHistory] = useState([]);

  const loadStats = async () => {
    try { const r = await API.get("/admin/stats"); setStats(r.data); } catch {}
  };
  const loadUsers = async () => {
    setLoading(true);
    try { const r = await API.get("/admin/users"); setUsers(r.data); } catch {} finally { setLoading(false); }
  };
  const loadLoans = async () => {
    setLoading(true);
    try { const r = await API.get("/admin/loans"); setLoans(r.data); } catch {} finally { setLoading(false); }
  };
  const loadTxns = async () => {
    setLoading(true);
    try { const r = await API.get("/admin/transactions"); setTxns(r.data); } catch {} finally { setLoading(false); }
  };

  useEffect(() => { loadStats(); }, []);
  useEffect(() => {
    setMsg(null);
    if (tab === "users" || tab === "pending") loadUsers();
    else if (tab === "loans") loadLoans();
    else if (tab === "transactions") loadTxns();
    else if (tab === "balance") setAdjMsg(null);
  }, [tab]);

  const act = async (fn) => {
    setMsg(null);
    try { await fn(); setMsg({ text: "Action successful", type: "s" }); loadStats(); }
    catch (e) { setMsg({ text: e.response?.data?.error || "Failed", type: "e" }); }
  };

  const approveUser = (id) => act(async () => { await API.post(`/admin/approve-user/${id}`); loadUsers(); });
  const rejectUser  = (id) => act(async () => { await API.post(`/admin/reject-user/${id}`); loadUsers(); });
  const approveLoan = (id) => act(async () => { await API.post(`/admin/approve-loan/${id}`); loadLoans(); });
  const rejectLoan  = (id) => act(async () => { await API.post(`/admin/reject-loan/${id}`); loadLoans(); });
  const applyPenalty = () => act(async () => {
    const r = await API.post("/admin/apply-penalty");
    setMsg({ text: r.data.message + ` — Total: ₹${r.data.total_penalty}`, type: "s" });
    loadLoans();
  });

  const lookupAccount = async () => {
    if (!adjAccNo.trim()) { setAdjMsg({ text: "Enter account number", type: "e" }); return; }
    setAdjLookupLoading(true); setAdjMsg(null); setAdjPreview(null);
    try {
      const r = await API.get(`/admin/lookup-account?account_number=${adjAccNo.trim()}`);
      setAdjPreview(r.data);
    } catch (e) {
      setAdjMsg({ text: e.response?.data?.error || "Account not found", type: "e" });
    } finally { setAdjLookupLoading(false); }
  };

  const submitAdjustment = async () => {
    if (!adjPreview) { setAdjMsg({ text: "Look up an account first", type: "e" }); return; }
    if (!adjAmount || Number(adjAmount) <= 0) { setAdjMsg({ text: "Enter a valid amount", type: "e" }); return; }
    setAdjLoading(true); setAdjMsg(null);
    try {
      const r = await API.post("/admin/adjust-balance", {
        account_number: adjPreview.account_number,
        amount: Number(adjAmount),
        action: adjAction,
        note: adjNote || "Admin adjustment"
      });
      setAdjMsg({ text: `${r.data.message} • New balance: ₹${Number(r.data.new_balance).toLocaleString("en-IN")}`, type: "s" });
      setAdjPreview(p => ({ ...p, balance: r.data.new_balance }));
      setAdjHistory(h => [{
        account_number: adjPreview.account_number,
        name: adjPreview.name,
        amount: Number(adjAmount),
        action: adjAction,
        note: adjNote || "Admin adjustment",
        prev: r.data.previous_balance,
        next: r.data.new_balance,
        time: new Date().toLocaleString("en-IN")
      }, ...h].slice(0, 20));
      setAdjAmount("");
      setAdjNote("");
      loadStats();
    } catch (e) {
      setAdjMsg({ text: e.response?.data?.error || "Failed", type: "e" });
    } finally { setAdjLoading(false); }
  };

  const pendingUsers = users.filter(u => u.status === "PENDING");
  const allUsers     = users.filter(u => u.status !== "PENDING");
  const fmtDate = (dt) => {
    try { return new Date(dt).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }
    catch { return dt; }
  };

  return (
    <>
      <style>{s}</style>
      <div className="page-root">
        <Navbar />
        <div className="page-body">
          <h1 className="page-title">Admin Panel</h1>
          <p className="page-sub">Monitor and manage all banking operations</p>

          {stats && (
            <div className="stats-grid">
              <div className="stat-card"><div className="stat-label">Total Customers</div><div className="stat-value">{stats.total_users}</div></div>
              <div className="stat-card"><div className="stat-label">Pending Approvals</div><div className="stat-value warn">{stats.pending_users}</div></div>
              <div className="stat-card"><div className="stat-label">Pending Loans</div><div className="stat-value warn">{stats.pending_loans}</div></div>
              <div className="stat-card"><div className="stat-label">Active Loans</div><div className="stat-value accent">{stats.active_loans}</div></div>
              <div className="stat-card"><div className="stat-label">Total Deposits</div><div className="stat-value accent" style={{ fontSize: 22 }}>₹{Number(stats.total_balance).toLocaleString("en-IN")}</div></div>
              <div className="stat-card"><div className="stat-label">Total Transactions</div><div className="stat-value">{stats.total_transactions}</div></div>
            </div>
          )}

          {msg && <div className={`msg ${msg.type}`}>{msg.text}</div>}

          <div className="tabs">
            {[
              { k: "users",        l: "All Users" },
              { k: "pending",      l: `⚠ Pending (${stats?.pending_users ?? "..."})` },
              { k: "loans",        l: "Loans" },
              { k: "transactions", l: "Transactions" },
              { k: "balance",      l: "💰 Adjust Balance" },
            ].map(t => (
              <button key={t.k} className={`tab-btn${tab === t.k ? " active" : ""}`} onClick={() => setTab(t.k)}>
                {t.l}
              </button>
            ))}
          </div>

          {/* ALL USERS */}
          {tab === "users" && (
            loading ? <div className="loading-state">Loading...</div> :
            <div className="table-wrap">
              <table>
                <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Tier</th><th>Account No.</th><th>Balance</th><th>Status</th></tr></thead>
                <tbody>
                  {allUsers.length === 0
                    ? <tr><td colSpan={7} style={{ textAlign: "center", padding: 40, color: "rgba(255,255,255,0.25)" }}>No users</td></tr>
                    : allUsers.map(u => (
                      <tr key={u.user_id}>
                        <td><b style={{ color: "#e8f0e9" }}>{u.name}</b></td>
                        <td>{u.email}</td><td>{u.phone}</td>
                        <td><span className={`tier-badge tier-${u.tier}`}>{u.tier}</span></td>
                        <td className="monospace">{u.account_number || "—"}</td>
                        <td>{u.balance !== null ? `₹${Number(u.balance).toLocaleString("en-IN")}` : "—"}</td>
                        <td><span className={`badge badge-${(u.status || "pending").toLowerCase()}`}>{u.status}</span></td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {/* PENDING USERS */}
          {tab === "pending" && (
            loading ? <div className="loading-state">Loading...</div> :
            <div className="table-wrap">
              <table>
                <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Income</th><th>Tier</th><th>Actions</th></tr></thead>
                <tbody>
                  {pendingUsers.length === 0
                    ? <tr><td colSpan={6} style={{ textAlign: "center", padding: 40, color: "rgba(255,255,255,0.25)" }}>✅ No pending approvals</td></tr>
                    : pendingUsers.map(u => (
                      <tr key={u.user_id}>
                        <td><b style={{ color: "#e8f0e9" }}>{u.name}</b></td>
                        <td>{u.email}</td><td>{u.phone}</td>
                        <td>₹{Number(u.income).toLocaleString("en-IN")}</td>
                        <td><span className={`tier-badge tier-${u.tier}`}>{u.tier}</span></td>
                        <td>
                          <button className="act-approve" onClick={() => approveUser(u.user_id)}>✓ Approve</button>
                          <button className="act-reject"  onClick={() => rejectUser(u.user_id)}>✗ Reject</button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {/* LOANS */}
          {tab === "loans" && (
            <>
              <button className="penalty-btn" onClick={applyPenalty}>⚡ Apply Penalty to All Active Loans</button>
              {loading ? <div className="loading-state">Loading...</div> :
                <div className="table-wrap">
                  <table>
                    <thead><tr><th>ID</th><th>Customer</th><th>Tier</th><th>Amount</th><th>EMI</th><th>Remaining</th><th>Rate</th><th>Tenure</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                      {loans.length === 0
                        ? <tr><td colSpan={10} style={{ textAlign: "center", padding: 40, color: "rgba(255,255,255,0.25)" }}>No loans</td></tr>
                        : loans.map(l => (
                          <tr key={l.id}>
                            <td className="monospace">#{l.id}</td>
                            <td><b style={{ color: "#e8f0e9" }}>{l.name}</b><div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)" }}>{l.email}</div></td>
                            <td><span className={`tier-badge tier-${l.tier}`}>{l.tier}</span></td>
                            <td>₹{Number(l.loan_amount).toLocaleString("en-IN")}</td>
                            <td>₹{Number(l.emi).toLocaleString("en-IN")}</td>
                            <td>₹{Number(l.remaining_amount).toLocaleString("en-IN")}</td>
                            <td>{l.interest_rate}%</td>
                            <td>{l.tenure_months}mo</td>
                            <td><span className={`badge badge-${l.status.toLowerCase()}`}>{l.status}</span></td>
                            <td>
                              {l.status === "PENDING" && (
                                <><button className="act-approve" onClick={() => approveLoan(l.id)}>✓</button>
                                  <button className="act-reject"  onClick={() => rejectLoan(l.id)}>✗</button></>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>}
            </>
          )}

          {/* TRANSACTIONS */}
          {tab === "transactions" && (
            loading ? <div className="loading-state">Loading...</div> :
            <div className="table-wrap">
              <table>
                <thead><tr><th>ID</th><th>From</th><th>To</th><th>Amount</th><th>Mode</th><th>Charge</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>
                  {txns.length === 0
                    ? <tr><td colSpan={8} style={{ textAlign: "center", padding: 40, color: "rgba(255,255,255,0.25)" }}>No transactions</td></tr>
                    : txns.map(t => (
                      <tr key={t.id}>
                        <td className="monospace">#{t.id}</td>
                        <td className="monospace" style={{ fontSize: 12 }}>{t.from_account}</td>
                        <td className="monospace" style={{ fontSize: 12 }}>{t.to_account}</td>
                        <td style={{ color: "#3ddc84", fontWeight: 600 }}>₹{Number(t.amount).toLocaleString("en-IN")}</td>
                        <td>{t.mode}</td>
                        <td>{t.charge > 0 ? `₹${t.charge}` : "—"}</td>
                        <td><span className="badge badge-active">{t.status}</span></td>
                        <td style={{ fontSize: 11, color: "rgba(255,255,255,0.35)" }}>{fmtDate(t.created_at)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ADJUST BALANCE */}
          {tab === "balance" && (
            <div className="adj-grid">

              {/* LEFT — Form */}
              <div className="adj-card">
                <div className="adj-card-title">💰 Credit / Debit Account</div>

                <div className="f-field">
                  <label className="f-label">Account Number</label>
                  <input
                    className="f-input"
                    placeholder="Enter 10-digit account number"
                    value={adjAccNo}
                    onChange={e => { setAdjAccNo(e.target.value); setAdjPreview(null); setAdjMsg(null); }}
                    onKeyDown={e => e.key === "Enter" && lookupAccount()}
                  />
                </div>
                <button className="lookup-btn" onClick={lookupAccount} disabled={adjLookupLoading}>
                  {adjLookupLoading ? "Looking up..." : "🔍 Look Up Account"}
                </button>

                {adjPreview && (
                  <div style={{ marginTop: 18 }}>
                    <div className="acc-preview">
                      <div className="acc-preview-name">{adjPreview.name}</div>
                      <div className="acc-preview-meta">
                        <span>{adjPreview.account_number}</span>
                        <span>{adjPreview.email}</span>
                        <span className={`tier-badge tier-${adjPreview.account_tier || adjPreview.tier}`}>
                          {adjPreview.account_tier || adjPreview.tier}
                        </span>
                      </div>
                      <div className="acc-preview-bal">₹ {Number(adjPreview.balance).toLocaleString("en-IN")}</div>
                    </div>

                    <div className="f-field">
                      <label className="f-label">Action</label>
                      <div className="action-toggle">
                        <button className={`action-opt credit${adjAction === "CREDIT" ? " selected" : ""}`} onClick={() => setAdjAction("CREDIT")}>
                          ↑ Credit (Add Money)
                        </button>
                        <button className={`action-opt debit${adjAction === "DEBIT" ? " selected" : ""}`} onClick={() => setAdjAction("DEBIT")}>
                          ↓ Debit (Deduct Money)
                        </button>
                      </div>
                    </div>

                    <div className="f-field">
                      <label className="f-label">Amount (₹)</label>
                      <input className="f-input" type="number" placeholder="Enter amount"
                        value={adjAmount} onChange={e => setAdjAmount(e.target.value)} />
                    </div>

                    <div className="f-field">
                      <label className="f-label">Note / Reason</label>
                      <input className="f-input" placeholder="e.g. Salary credit, Penalty, Correction..."
                        value={adjNote} onChange={e => setAdjNote(e.target.value)} />
                    </div>

                    {adjAmount && Number(adjAmount) > 0 && (
                      <div style={{
                        background: adjAction === "CREDIT" ? "rgba(61,220,132,0.05)" : "rgba(255,80,80,0.05)",
                        border: `1px solid ${adjAction === "CREDIT" ? "rgba(61,220,132,0.15)" : "rgba(255,80,80,0.15)"}`,
                        borderRadius: 9, padding: "12px 14px", marginBottom: 14
                      }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, fontSize: 13 }}>
                          <span style={{ color: "rgba(255,255,255,0.4)" }}>Current balance</span>
                          <span>₹{Number(adjPreview.balance).toLocaleString("en-IN")}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, fontSize: 13 }}>
                          <span style={{ color: "rgba(255,255,255,0.4)" }}>{adjAction === "CREDIT" ? "+ Adding" : "− Deducting"}</span>
                          <span style={{ color: adjAction === "CREDIT" ? "#3ddc84" : "#ff6060" }}>
                            ₹{Number(adjAmount).toLocaleString("en-IN")}
                          </span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid rgba(255,255,255,0.07)", paddingTop: 8, fontWeight: 600, fontSize: 13 }}>
                          <span>New balance</span>
                          <span style={{ color: adjAction === "CREDIT" ? "#3ddc84" : "#ff6060", fontFamily: "'Playfair Display', serif", fontSize: 17 }}>
                            ₹{(adjAction === "CREDIT"
                              ? Number(adjPreview.balance) + Number(adjAmount)
                              : Number(adjPreview.balance) - Number(adjAmount)
                            ).toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>
                    )}

                    <button className={`submit-btn ${adjAction.toLowerCase()}`} onClick={submitAdjustment} disabled={adjLoading}>
                      {adjLoading
                        ? "Processing..."
                        : adjAction === "CREDIT"
                          ? `✓ Credit ₹${Number(adjAmount || 0).toLocaleString("en-IN")} to Account`
                          : `✓ Debit ₹${Number(adjAmount || 0).toLocaleString("en-IN")} from Account`}
                    </button>
                  </div>
                )}

                {adjMsg && <div className={`msg ${adjMsg.type}`} style={{ marginTop: 14 }}>{adjMsg.text}</div>}
              </div>

              {/* RIGHT — Session History */}
              <div className="adj-card">
                <div className="adj-card-title">
                  🕒 Adjustment History
                  <span style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", fontWeight: 400 }}>(this session)</span>
                </div>
                {adjHistory.length === 0 ? (
                  <div style={{ color: "rgba(255,255,255,0.2)", fontSize: 13, textAlign: "center", padding: "32px 0" }}>
                    No adjustments yet.<br />
                    <span style={{ fontSize: 11 }}>History appears here after each transaction.</span>
                  </div>
                ) : adjHistory.map((h, i) => (
                  <div key={i} className="history-item">
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#e8f0e9" }}>{h.name}</div>
                      <div className="history-acc">{h.account_number}</div>
                      <div className="history-note">{h.note}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div className={`history-amt ${h.action.toLowerCase()}`}>
                        {h.action === "CREDIT" ? "+" : "−"}₹{Number(h.amount).toLocaleString("en-IN")}
                      </div>
                      <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 2 }}>
                        ₹{Number(h.prev).toLocaleString("en-IN")} → ₹{Number(h.next).toLocaleString("en-IN")}
                      </div>
                      <div style={{ fontSize: 10, color: "rgba(255,255,255,0.25)", marginTop: 2 }}>{h.time}</div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

        </div>
      </div>
    </>
  );
}
