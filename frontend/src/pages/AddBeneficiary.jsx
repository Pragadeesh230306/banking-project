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

  .form-card {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 18px;
    padding: 28px;
    margin-bottom: 32px;
  }

  .form-title {
    font-size: 15px;
    font-weight: 600;
    color: #e8f0e9;
    margin-bottom: 20px;
  }

  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  @media (max-width: 520px) { .form-row { grid-template-columns: 1fr; } }

  .f-field { margin-bottom: 14px; }
  .f-label { display: block; font-size: 11px; font-weight: 500; letter-spacing: 1.2px; text-transform: uppercase; color: rgba(255,255,255,0.35); margin-bottom: 6px; }
  .f-input { width: 100%; padding: 12px 14px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); border-radius: 9px; color: #e8f0e9; font-family: 'DM Sans', sans-serif; font-size: 14px; outline: none; transition: border-color 0.2s; }
  .f-input:focus { border-color: rgba(61,220,132,0.4); }
  .f-input::placeholder { color: rgba(255,255,255,0.2); }

  .submit-btn { width: 100%; padding: 13px; background: linear-gradient(135deg,#3ddc84,#2ab56c); border: none; border-radius: 9px; color: #0a0c10; font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 600; cursor: pointer; transition: opacity 0.2s; margin-top: 6px; }
  .submit-btn:hover { opacity: 0.9; }
  .submit-btn:disabled { opacity: 0.5; }

  .msg { margin-top: 12px; padding: 11px 14px; border-radius: 8px; font-size: 13px; text-align: center; }
  .msg.s { background: rgba(61,220,132,0.1); color: #3ddc84; border: 1px solid rgba(61,220,132,0.2); }
  .msg.e { background: rgba(255,80,80,0.1); color: #ff6060; border: 1px solid rgba(255,80,80,0.2); }

  .section-title { font-size: 14px; font-weight: 600; color: rgba(255,255,255,0.6); margin-bottom: 14px; letter-spacing: 0.5px; }

  .ben-list { display: flex; flex-direction: column; gap: 10px; }

  .ben-card {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 12px;
    padding: 16px 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .ben-name { font-size: 14px; font-weight: 600; color: #e8f0e9; }
  .ben-details { font-size: 12px; color: rgba(255,255,255,0.35); margin-top: 3px; }
  .ben-acc { font-family: monospace; color: rgba(255,255,255,0.5); font-size: 13px; }
  .empty-state { color: rgba(255,255,255,0.25); font-size: 13px; text-align: center; padding: 20px; }
`;

export default function AddBeneficiary() {
  const [form, setForm] = useState({ beneficiary_name: "", account_number: "", ifsc_code: "" });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);
  const [beneficiaries, setBeneficiaries] = useState([]);

  const loadBeneficiaries = async () => {
    try {
      const res = await API.get("/beneficiaries");
      setBeneficiaries(res.data);
    } catch {}
  };

  useEffect(() => { loadBeneficiaries(); }, []);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async () => {
    if (!form.beneficiary_name || !form.account_number || !form.ifsc_code) {
      setMsg({ text: "All fields required", type: "e" }); return;
    }
    setLoading(true);
    setMsg(null);
    try {
      const res = await API.post("/add-beneficiary", form);
      setMsg({ text: res.data.message, type: "s" });
      setForm({ beneficiary_name: "", account_number: "", ifsc_code: "" });
      loadBeneficiaries();
    } catch (e) {
      setMsg({ text: e.response?.data?.error || "Failed", type: "e" });
    } finally { setLoading(false); }
  };

  return (
    <>
      <style>{s}</style>
      <div className="page-root">
        <Navbar />
        <div className="page-body">
          <h1 className="page-title">Beneficiaries</h1>
          <p className="page-sub">Add and manage trusted payees</p>

          <div className="form-card">
            <div className="form-title">➕ Add New Beneficiary</div>
            <div className="f-field">
              <label className="f-label">Beneficiary Name</label>
              <input className="f-input" name="beneficiary_name" placeholder="Full name"
                value={form.beneficiary_name} onChange={handleChange} />
            </div>
            <div className="form-row">
              <div className="f-field">
                <label className="f-label">Account Number</label>
                <input className="f-input" name="account_number" placeholder="10-digit account number"
                  value={form.account_number} onChange={handleChange} />
              </div>
              <div className="f-field">
                <label className="f-label">IFSC Code</label>
                <input className="f-input" name="ifsc_code" placeholder="e.g. NEXB0001234"
                  value={form.ifsc_code} onChange={handleChange} />
              </div>
            </div>
            <button className="submit-btn" onClick={submit} disabled={loading}>
              {loading ? "Adding..." : "Add Beneficiary"}
            </button>
            {msg && <div className={`msg ${msg.type}`}>{msg.text}</div>}
          </div>

          <div className="section-title">YOUR BENEFICIARIES ({beneficiaries.length})</div>
          {beneficiaries.length === 0 ? (
            <div className="empty-state">No beneficiaries added yet.</div>
          ) : (
            <div className="ben-list">
              {beneficiaries.map(b => (
                <div key={b.id} className="ben-card">
                  <div>
                    <div className="ben-name">{b.beneficiary_name}</div>
                    <div className="ben-details">IFSC: {b.ifsc_code}</div>
                  </div>
                  <div className="ben-acc">{b.account_number}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
