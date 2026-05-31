import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import API from "../api/api";

const s = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=DM+Sans:wght@300;400;500&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  .page-root { min-height: 100vh; background: #0a0c10; font-family: 'DM Sans', sans-serif; color: #e8f0e9; padding-top: 60px; }
  .page-body { max-width: 540px; margin: 0 auto; padding: 40px 24px; }
  .page-title { font-family: 'Playfair Display', serif; font-size: 28px; font-weight: 700; margin-bottom: 6px; }
  .page-sub { font-size: 13px; color: rgba(255,255,255,0.3); margin-bottom: 32px; }

  .transfer-card {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 18px;
    padding: 32px 28px;
  }

  .step-indicator {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 28px;
  }

  .step-dot {
    width: 8px; height: 8px;
    border-radius: 50%;
    background: rgba(255,255,255,0.15);
    transition: background 0.3s;
  }

  .step-dot.active { background: #3ddc84; }
  .step-line { flex: 1; height: 1px; background: rgba(255,255,255,0.08); }

  .f-field { margin-bottom: 16px; }
  .f-label { display: block; font-size: 11px; font-weight: 500; letter-spacing: 1.2px; text-transform: uppercase; color: rgba(255,255,255,0.35); margin-bottom: 6px; }
  .f-input, .f-select { width: 100%; padding: 12px 14px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); border-radius: 9px; color: #e8f0e9; font-family: 'DM Sans', sans-serif; font-size: 14px; outline: none; transition: border-color 0.2s; }
  .f-input:focus, .f-select:focus { border-color: rgba(61,220,132,0.4); }
  .f-input::placeholder { color: rgba(255,255,255,0.2); }
  .f-select option { background: #1a1c22; }

  .charge-info {
    background: rgba(255,200,0,0.07);
    border: 1px solid rgba(255,200,0,0.15);
    border-radius: 9px;
    padding: 12px 14px;
    font-size: 12px;
    color: rgba(255,200,0,0.8);
    margin-bottom: 16px;
  }

  .submit-btn { width: 100%; padding: 13px; background: linear-gradient(135deg,#3ddc84,#2ab56c); border: none; border-radius: 9px; color: #0a0c10; font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 600; cursor: pointer; transition: opacity 0.2s; }
  .submit-btn:hover { opacity: 0.9; }
  .submit-btn:disabled { opacity: 0.5; cursor: not-allowed; }

  .back-btn { width: 100%; padding: 12px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); border-radius: 9px; color: rgba(255,255,255,0.5); font-family: 'DM Sans', sans-serif; font-size: 13px; cursor: pointer; margin-top: 10px; transition: all 0.2s; }
  .back-btn:hover { background: rgba(255,255,255,0.08); }

  .msg { margin-top: 12px; padding: 11px 14px; border-radius: 8px; font-size: 13px; text-align: center; }
  .msg.s { background: rgba(61,220,132,0.1); color: #3ddc84; border: 1px solid rgba(61,220,132,0.2); }
  .msg.e { background: rgba(255,80,80,0.1); color: #ff6060; border: 1px solid rgba(255,80,80,0.2); }

  .otp-hint { font-size: 12px; color: rgba(255,255,255,0.3); text-align: center; margin-bottom: 20px; }

  .summary-box {
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 10px;
    padding: 14px 16px;
    margin-bottom: 20px;
    font-size: 13px;
  }

  .summary-row { display: flex; justify-content: space-between; padding: 5px 0; color: rgba(255,255,255,0.5); }
  .summary-row strong { color: #e8f0e9; }
  .summary-total { border-top: 1px solid rgba(255,255,255,0.08); margin-top: 8px; padding-top: 8px; color: #e8f0e9; font-weight: 600; }
`;

export default function Transfer() {
  const [step, setStep] = useState(1);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [form, setForm] = useState({ beneficiary_name: "", amount: "", mode: "NEFT" });
  const [pendingInfo, setPendingInfo] = useState(null);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    API.get("/beneficiaries").then(r => setBeneficiaries(r.data)).catch(() => {});
  }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const initiate = async () => {
    if (!form.beneficiary_name || !form.amount) {
      setMsg({ text: "Fill all fields", type: "e" }); return;
    }
    setLoading(true); setMsg(null);
    try {
      const res = await API.post("/transfer/initiate", {
        beneficiary_name: form.beneficiary_name,
        amount: Number(form.amount),
        mode: form.mode
      });
      setPendingInfo(res.data);
      setStep(2);
      setMsg({ text: "OTP sent to your registered email", type: "s" });
    } catch (e) {
      setMsg({ text: e.response?.data?.error || "Initiation failed", type: "e" });
    } finally { setLoading(false); }
  };

  const verify = async () => {
    if (!otp) { setMsg({ text: "Enter OTP", type: "e" }); return; }
    setLoading(true); setMsg(null);
    try {
      const res = await API.post("/transfer/verify", { otp });
      setMsg({ text: res.data.message, type: "s" });
      setStep(3);
    } catch (e) {
      setMsg({ text: e.response?.data?.error || "OTP failed", type: "e" });
    } finally { setLoading(false); }
  };

  const reset = () => {
    setStep(1); setOtp(""); setMsg(null);
    setForm({ beneficiary_name: "", amount: "", mode: "NEFT" });
    setPendingInfo(null);
  };

  const chargeInfo = form.mode === "IMPS" ? "₹15 IMPS charge" : form.mode === "RTGS" ? "₹25 RTGS charge" : "No charge (NEFT)";

  return (
    <>
      <style>{s}</style>
      <div className="page-root">
        <Navbar />
        <div className="page-body">
          <h1 className="page-title">Transfer Money</h1>
          <p className="page-sub">Secure OTP-verified fund transfer</p>

          <div className="transfer-card">
            <div className="step-indicator">
              <div className={`step-dot ${step >= 1 ? "active" : ""}`} />
              <div className="step-line" />
              <div className={`step-dot ${step >= 2 ? "active" : ""}`} />
              <div className="step-line" />
              <div className={`step-dot ${step >= 3 ? "active" : ""}`} />
            </div>

            {/* STEP 1: Details */}
            {step === 1 && (
              <>
                <div className="f-field">
                  <label className="f-label">Beneficiary</label>
                  {beneficiaries.length > 0 ? (
                    <select className="f-select" value={form.beneficiary_name}
                      onChange={e => set("beneficiary_name", e.target.value)}>
                      <option value="">— Select beneficiary —</option>
                      {beneficiaries.map(b => (
                        <option key={b.id} value={b.beneficiary_name}>{b.beneficiary_name} ({b.account_number})</option>
                      ))}
                    </select>
                  ) : (
                    <input className="f-input" placeholder="Beneficiary name (add in Beneficiaries page)"
                      value={form.beneficiary_name} onChange={e => set("beneficiary_name", e.target.value)} />
                  )}
                </div>
                <div className="f-field">
                  <label className="f-label">Amount (₹)</label>
                  <input className="f-input" type="number" placeholder="0.00"
                    value={form.amount} onChange={e => set("amount", e.target.value)} />
                </div>
                <div className="f-field">
                  <label className="f-label">Transfer Mode</label>
                  <select className="f-select" value={form.mode} onChange={e => set("mode", e.target.value)}>
                    <option value="NEFT">NEFT — Free, 2hrs</option>
                    <option value="IMPS">IMPS — ₹15 charge, Instant</option>
                    <option value="RTGS">RTGS — ₹25 charge, Same day</option>
                  </select>
                </div>
                {form.amount && (
                  <div className="charge-info">
                    ⚡ {chargeInfo}
                    {form.mode !== "NEFT" && form.amount &&
                      ` • Total: ₹${(Number(form.amount) + (form.mode === "IMPS" ? 15 : 25)).toLocaleString("en-IN")}`}
                  </div>
                )}
                <button className="submit-btn" onClick={initiate} disabled={loading}>
                  {loading ? "Sending OTP..." : "Send OTP →"}
                </button>
              </>
            )}

            {/* STEP 2: OTP */}
            {step === 2 && (
              <>
                {pendingInfo && (
                  <div className="summary-box">
                    <div className="summary-row"><span>To</span><strong>{form.beneficiary_name}</strong></div>
                    <div className="summary-row"><span>Amount</span><strong>₹{Number(form.amount).toLocaleString("en-IN")}</strong></div>
                    <div className="summary-row"><span>Mode</span><strong>{form.mode}</strong></div>
                    <div className="summary-row"><span>Charge</span><strong>₹{pendingInfo.charge}</strong></div>
                    <div className="summary-row summary-total"><span>Total Debit</span><strong>₹{pendingInfo.total}</strong></div>
                  </div>
                )}
                <p className="otp-hint">Enter the OTP sent to your registered email</p>
                <div className="f-field">
                  <label className="f-label">OTP Code</label>
                  <input className="f-input" placeholder="6-digit OTP"
                    value={otp} onChange={e => setOtp(e.target.value)} />
                </div>
                <button className="submit-btn" onClick={verify} disabled={loading}>
                  {loading ? "Verifying..." : "Confirm Transfer"}
                </button>
                <button className="back-btn" onClick={() => { setStep(1); setMsg(null); }}>← Back</button>
              </>
            )}

            {/* STEP 3: Success */}
            {step === 3 && (
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <div style={{ fontSize: "48px", marginBottom: "16px" }}>✅</div>
                <div style={{ fontSize: "18px", fontWeight: 600, color: "#3ddc84", marginBottom: "8px" }}>
                  Transfer Successful!
                </div>
                <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.4)", marginBottom: "28px" }}>
                  ₹{Number(form.amount).toLocaleString("en-IN")} sent to {form.beneficiary_name}
                </div>
                <button className="submit-btn" onClick={reset}>New Transfer</button>
              </div>
            )}

            {msg && <div className={`msg ${msg.type}`}>{msg.text}</div>}
          </div>
        </div>
      </div>
    </>
  );
}
