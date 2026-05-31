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

  .section { margin-bottom: 36px; }
  .section-header { font-size: 13px; font-weight: 600; letter-spacing: 1.5px; text-transform: uppercase; color: rgba(255,255,255,0.35); margin-bottom: 16px; }

  .form-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 18px; padding: 24px 24px 20px; }

  .f-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  @media (max-width: 480px) { .f-row { grid-template-columns: 1fr; } }
  .f-field { margin-bottom: 14px; }
  .f-label { display: block; font-size: 11px; font-weight: 500; letter-spacing: 1.2px; text-transform: uppercase; color: rgba(255,255,255,0.35); margin-bottom: 6px; }
  .f-input { width: 100%; padding: 11px 13px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; color: #e8f0e9; font-family: 'DM Sans', sans-serif; font-size: 14px; outline: none; transition: border-color 0.2s; }
  .f-input:focus { border-color: rgba(61,220,132,0.4); }
  .f-input::placeholder { color: rgba(255,255,255,0.2); }

  .submit-btn { width: 100%; padding: 12px; background: linear-gradient(135deg,#3ddc84,#2ab56c); border: none; border-radius: 9px; color: #0a0c10; font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 600; cursor: pointer; transition: opacity 0.2s; margin-top: 4px; }
  .submit-btn:hover { opacity: 0.9; }
  .submit-btn:disabled { opacity: 0.5; cursor: not-allowed; }

  .msg { margin-top: 12px; padding: 11px 14px; border-radius: 8px; font-size: 13px; text-align: center; }
  .msg.s { background: rgba(61,220,132,0.1); color: #3ddc84; border: 1px solid rgba(61,220,132,0.2); }
  .msg.e { background: rgba(255,80,80,0.1); color: #ff6060; border: 1px solid rgba(255,80,80,0.2); }

  .loan-list { display: flex; flex-direction: column; gap: 14px; }

  .loan-card {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px;
    padding: 20px;
  }

  .loan-card-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 14px; }
  .loan-id { font-size: 12px; color: rgba(255,255,255,0.3); }
  .loan-status { padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; letter-spacing: 0.5px; }
  .loan-status.ACTIVE { background: rgba(61,220,132,0.12); color: #3ddc84; }
  .loan-status.PENDING { background: rgba(255,200,0,0.12); color: #ffc800; }
  .loan-status.CLOSED { background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.4); }
  .loan-status.REJECTED { background: rgba(255,80,80,0.1); color: #ff6060; }

  .loan-amounts { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; margin-bottom: 16px; }
  .loan-metric { font-size: 12px; color: rgba(255,255,255,0.3); }
  .loan-metric strong { display: block; font-size: 16px; color: #e8f0e9; margin-top: 3px; font-family: 'Playfair Display', serif; }

  .progress-bar { height: 4px; background: rgba(255,255,255,0.08); border-radius: 4px; margin-bottom: 16px; overflow: hidden; }
  .progress-fill { height: 100%; background: linear-gradient(90deg,#3ddc84,#2ab56c); border-radius: 4px; transition: width 0.5s; }

  .emi-row { display: flex; gap: 10px; align-items: center; }
  .emi-input { flex: 1; padding: 10px 12px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; color: #e8f0e9; font-family: 'DM Sans', sans-serif; font-size: 13px; outline: none; }
  .emi-input:focus { border-color: rgba(61,220,132,0.4); }
  .emi-btn { padding: 10px 18px; background: linear-gradient(135deg,#3ddc84,#2ab56c); border: none; border-radius: 8px; color: #0a0c10; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap; }
  .emi-btn:disabled { opacity: 0.5; cursor: not-allowed; }

  .empty-state { color: rgba(255,255,255,0.25); font-size: 13px; text-align: center; padding: 30px; }
`;

export default function Loans() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ loan_amount: "", tenure_months: "" });
  const [applying, setApplying] = useState(false);
  const [applyMsg, setApplyMsg] = useState(null);
  const [payAmounts, setPayAmounts] = useState({});
  const [payingId, setPayingId] = useState(null);

  const loadLoans = async () => {
    try {
      const res = await API.get("/loans");
      setLoans(res.data);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { loadLoans(); }, []);

  const applyLoan = async () => {
    if (!form.loan_amount || !form.tenure_months) {
      setApplyMsg({ text: "Fill all fields", type: "e" }); return;
    }
    setApplying(true); setApplyMsg(null);
    try {
      const res = await API.post("/loan/request", {
        loan_amount: Number(form.loan_amount),
        tenure_months: Number(form.tenure_months)
      });
      setApplyMsg({ text: res.data.message + ` (EMI: ₹${res.data.emi})`, type: "s" });
      setForm({ loan_amount: "", tenure_months: "" });
      loadLoans();
    } catch (e) {
      setApplyMsg({ text: e.response?.data?.error || "Failed", type: "e" });
    } finally { setApplying(false); }
  };

  const payEMI = async (loanId) => {
    const amount = payAmounts[loanId];
    if (!amount || amount <= 0) { alert("Enter valid amount"); return; }
    setPayingId(loanId);
    try {
      const res = await API.post("/loan/pay-emi", { loan_id: loanId, amount: Number(amount) });
      alert(`EMI paid! Remaining: ₹${res.data.remaining}`);
      setPayAmounts(p => ({ ...p, [loanId]: "" }));
      loadLoans();
    } catch (e) {
      alert(e.response?.data?.error || "Payment failed");
    } finally { setPayingId(null); }
  };

  const progressPercent = (loan) => {
    if (!loan.loan_amount) return 0;
    const total = loan.remaining_amount + loan.paid_amount;
    return Math.round((loan.paid_amount / total) * 100);
  };

  return (
    <>
      <style>{s}</style>
      <div className="page-root">
        <Navbar />
        <div className="page-body">
          <h1 className="page-title">Loans</h1>
          <p className="page-sub">Apply for loans and manage repayments</p>

          {/* APPLY FORM */}
          <div className="section">
            <div className="section-header">Apply for a New Loan</div>
            <div className="form-card">
              <div className="f-row">
                <div className="f-field">
                  <label className="f-label">Loan Amount (₹)</label>
                  <input className="f-input" type="number" placeholder="100000"
                    value={form.loan_amount}
                    onChange={e => setForm(f => ({ ...f, loan_amount: e.target.value }))} />
                </div>
                <div className="f-field">
                  <label className="f-label">Tenure (Months)</label>
                  <input className="f-input" type="number" placeholder="12"
                    value={form.tenure_months}
                    onChange={e => setForm(f => ({ ...f, tenure_months: e.target.value }))} />
                </div>
              </div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", marginBottom: 14 }}>
                Interest rate is based on your account tier. Loan subject to admin approval.
              </div>
              <button className="submit-btn" onClick={applyLoan} disabled={applying}>
                {applying ? "Submitting..." : "Apply for Loan"}
              </button>
              {applyMsg && <div className={`msg ${applyMsg.type}`}>{applyMsg.text}</div>}
            </div>
          </div>

          {/* LOAN LIST */}
          <div className="section">
            <div className="section-header">My Loans ({loans.length})</div>
            {loading ? (
              <div className="empty-state">Loading loans...</div>
            ) : loans.length === 0 ? (
              <div className="empty-state">No loans yet.</div>
            ) : (
              <div className="loan-list">
                {loans.map(loan => (
                  <div key={loan.id} className="loan-card">
                    <div className="loan-card-header">
                      <div className="loan-id">LOAN #{loan.id} • {loan.account_number}</div>
                      <span className={`loan-status ${loan.status}`}>{loan.status}</span>
                    </div>
                    <div className="loan-amounts">
                      <div className="loan-metric">
                        Loan Amount<strong>₹{Number(loan.loan_amount).toLocaleString("en-IN")}</strong>
                      </div>
                      <div className="loan-metric">
                        Remaining<strong>₹{Number(loan.remaining_amount).toLocaleString("en-IN")}</strong>
                      </div>
                      <div className="loan-metric">
                        Monthly EMI<strong>₹{Number(loan.emi).toLocaleString("en-IN")}</strong>
                      </div>
                    </div>
                    {loan.status === "ACTIVE" && (
                      <>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: progressPercent(loan) + "%" }} />
                        </div>
                        <div className="emi-row">
                          <input type="number" className="emi-input"
                            placeholder={`EMI ₹${Number(loan.emi).toLocaleString("en-IN")}`}
                            value={payAmounts[loan.id] || ""}
                            onChange={e => setPayAmounts(p => ({ ...p, [loan.id]: e.target.value }))} />
                          <button className="emi-btn"
                            onClick={() => payEMI(loan.id)}
                            disabled={payingId === loan.id}>
                            {payingId === loan.id ? "Paying..." : "Pay EMI"}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
