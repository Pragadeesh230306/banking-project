import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/api";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@300;400;500&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .auth-root {
    min-height: 100vh;
    background: #0a0c10;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: 'DM Sans', sans-serif;
    position: relative;
    overflow: hidden;
  }

  .auth-root::before {
    content: '';
    position: absolute;
    top: -30%;
    left: -20%;
    width: 70%;
    height: 80%;
    background: radial-gradient(ellipse, rgba(20,80,50,0.25) 0%, transparent 70%);
    pointer-events: none;
  }

  .auth-root::after {
    content: '';
    position: absolute;
    bottom: -20%;
    right: -10%;
    width: 60%;
    height: 70%;
    background: radial-gradient(ellipse, rgba(10,40,80,0.3) 0%, transparent 70%);
    pointer-events: none;
  }

  .auth-card {
    width: 440px;
    max-width: 95vw;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 20px;
    padding: 48px 44px;
    backdrop-filter: blur(20px);
    position: relative;
    z-index: 1;
  }

  .auth-logo {
    font-family: 'Playfair Display', serif;
    font-size: 26px;
    font-weight: 700;
    color: #e8f0e9;
    letter-spacing: -0.5px;
    margin-bottom: 4px;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .auth-logo-dot {
    width: 8px;
    height: 8px;
    background: #3ddc84;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .auth-tagline {
    font-size: 12px;
    color: rgba(255,255,255,0.3);
    letter-spacing: 2px;
    text-transform: uppercase;
    margin-bottom: 36px;
  }

  .auth-tabs {
    display: flex;
    gap: 4px;
    background: rgba(255,255,255,0.04);
    border-radius: 10px;
    padding: 4px;
    margin-bottom: 32px;
  }

  .auth-tab {
    flex: 1;
    padding: 8px;
    background: none;
    border: none;
    color: rgba(255,255,255,0.4);
    font-family: 'DM Sans', sans-serif;
    font-size: 12.5px;
    font-weight: 500;
    cursor: pointer;
    border-radius: 7px;
    transition: all 0.2s;
    letter-spacing: 0.3px;
  }

  .auth-tab.active {
    background: rgba(61,220,132,0.12);
    color: #3ddc84;
  }

  .auth-field {
    margin-bottom: 16px;
  }

  .auth-label {
    display: block;
    font-size: 11px;
    font-weight: 500;
    color: rgba(255,255,255,0.4);
    letter-spacing: 1.2px;
    text-transform: uppercase;
    margin-bottom: 7px;
  }

  .auth-input {
    width: 100%;
    padding: 13px 16px;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 10px;
    color: #e8f0e9;
    font-family: 'DM Sans', sans-serif;
    font-size: 14px;
    outline: none;
    transition: border-color 0.2s, background 0.2s;
  }

  .auth-input:focus {
    border-color: rgba(61,220,132,0.4);
    background: rgba(61,220,132,0.04);
  }

  .auth-input::placeholder { color: rgba(255,255,255,0.2); }

  .auth-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .auth-btn {
    width: 100%;
    padding: 14px;
    background: linear-gradient(135deg, #3ddc84, #2ab56c);
    border: none;
    border-radius: 10px;
    color: #0a0c10;
    font-family: 'DM Sans', sans-serif;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: opacity 0.2s, transform 0.1s;
    margin-top: 8px;
    letter-spacing: 0.3px;
  }

  .auth-btn:hover { opacity: 0.9; transform: translateY(-1px); }
  .auth-btn:active { transform: translateY(0); }
  .auth-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

  .auth-btn-sec {
    background: rgba(255,255,255,0.06);
    color: rgba(255,255,255,0.7);
    margin-top: 10px;
  }

  .auth-msg {
    margin-top: 14px;
    padding: 12px 16px;
    border-radius: 9px;
    font-size: 13px;
    text-align: center;
  }

  .auth-msg.success {
    background: rgba(61,220,132,0.1);
    color: #3ddc84;
    border: 1px solid rgba(61,220,132,0.2);
  }

  .auth-msg.error {
    background: rgba(255,80,80,0.1);
    color: #ff6060;
    border: 1px solid rgba(255,80,80,0.2);
  }

  .auth-step-info {
    font-size: 12px;
    color: rgba(255,255,255,0.35);
    text-align: center;
    margin-bottom: 20px;
    line-height: 1.6;
  }

  .auth-step-info strong { color: #3ddc84; }

  .divider {
    height: 1px;
    background: rgba(255,255,255,0.07);
    margin: 20px 0;
  }
`;

export default function Login() {
  const [mode, setMode] = useState("login");
  const [step, setStep] = useState(1); // for register OTP & forgot flow
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);
  const [form, setForm] = useState({});
  const nav = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const showMsg = (text, type = "success") => setMsg({ text, type });

  const handle = async (fn) => {
    setLoading(true);
    setMsg(null);
    try { await fn(); }
    catch (e) { showMsg(e.response?.data?.error || "Something went wrong", "error"); }
    finally { setLoading(false); }
  };

  // LOGIN
  const doLogin = () => handle(async () => {
    const res = await API.post("/login", { email: form.email, password: form.password });
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("role", res.data.role);
    localStorage.setItem("user_id", res.data.user_id);
    localStorage.setItem("name", res.data.name);
    if (res.data.role === "EMPLOYEE") nav("/admin");
    else nav("/dashboard");
  });

  // REGISTER step 1: send OTP
  const doRegisterOTP = () => handle(async () => {
    await API.post("/register", {
      name: form.name, email: form.email,
      phone: form.phone, income: form.income, password: form.password
    });
    showMsg("OTP sent to " + form.email);
    setStep(2);
  });

  // REGISTER step 2: verify OTP
  const doVerifyRegister = () => handle(async () => {
    const res = await API.post("/verify-register", { email: form.email, otp: form.otp });
    showMsg(res.data.message + " (Tier: " + res.data.tier + ")");
    setStep(3);
  });

  // FORGOT step 1: send OTP
  const doForgotOTP = () => handle(async () => {
    await API.post("/forgot-password", { email: form.email });
    showMsg("OTP sent to " + form.email);
    setStep(2);
  });

  // FORGOT step 2: reset password
  const doResetPassword = () => handle(async () => {
    await API.post("/reset-password", {
      email: form.email, otp: form.otp, new_password: form.new_password
    });
    showMsg("Password reset! You can now login.");
    setStep(3);
  });

  const switchMode = (m) => { setMode(m); setStep(1); setMsg(null); setForm({}); };

  return (
    <>
      <style>{styles}</style>
      <div className="auth-root">
        <div className="auth-card">
          <div className="auth-logo">
            <div className="auth-logo-dot" />
            NexBank
          </div>
          <div className="auth-tagline">Secure Digital Banking</div>

          <div className="auth-tabs">
            {["login", "register", "forgot"].map(m => (
              <button key={m} className={`auth-tab${mode === m ? " active" : ""}`}
                onClick={() => switchMode(m)}>
                {m === "login" ? "Login" : m === "register" ? "Register" : "Forgot"}
              </button>
            ))}
          </div>

          {/* ===== LOGIN ===== */}
          {mode === "login" && (
            <>
              <div className="auth-field">
                <label className="auth-label">Email Address</label>
                <input className="auth-input" type="email" placeholder="you@email.com"
                  onChange={e => set("email", e.target.value)} />
              </div>
              <div className="auth-field">
                <label className="auth-label">Password</label>
                <input className="auth-input" type="password" placeholder="••••••••"
                  onChange={e => set("password", e.target.value)} />
              </div>
              <button className="auth-btn" onClick={doLogin} disabled={loading}>
                {loading ? "Signing in..." : "Sign In →"}
              </button>
            </>
          )}

          {/* ===== REGISTER ===== */}
          {mode === "register" && step === 1 && (
            <>
              <div className="auth-field">
                <label className="auth-label">Full Name</label>
                <input className="auth-input" placeholder="John Doe"
                  onChange={e => set("name", e.target.value)} />
              </div>
              <div className="auth-row">
                <div className="auth-field">
                  <label className="auth-label">Phone</label>
                  <input className="auth-input" placeholder="9876543210"
                    onChange={e => set("phone", e.target.value)} />
                </div>
                <div className="auth-field">
                  <label className="auth-label">Annual Income (₹)</label>
                  <input className="auth-input" type="number" placeholder="500000"
                    onChange={e => set("income", e.target.value)} />
                </div>
              </div>
              <div className="auth-field">
                <label className="auth-label">Email Address</label>
                <input className="auth-input" type="email" placeholder="you@email.com"
                  onChange={e => set("email", e.target.value)} />
              </div>
              <div className="auth-field">
                <label className="auth-label">Password</label>
                <input className="auth-input" type="password" placeholder="Choose a strong password"
                  onChange={e => set("password", e.target.value)} />
              </div>
              <button className="auth-btn" onClick={doRegisterOTP} disabled={loading}>
                {loading ? "Sending OTP..." : "Send OTP →"}
              </button>
            </>
          )}

          {mode === "register" && step === 2 && (
            <>
              <p className="auth-step-info">OTP sent to <strong>{form.email}</strong><br/>Check your inbox and enter below.</p>
              <div className="auth-field">
                <label className="auth-label">Enter OTP</label>
                <input className="auth-input" placeholder="6-digit code"
                  onChange={e => set("otp", e.target.value)} />
              </div>
              <button className="auth-btn" onClick={doVerifyRegister} disabled={loading}>
                {loading ? "Verifying..." : "Verify & Register"}
              </button>
              <button className="auth-btn auth-btn-sec" onClick={() => setStep(1)}>← Back</button>
            </>
          )}

          {mode === "register" && step === 3 && (
            <p className="auth-step-info" style={{ textAlign: "center", padding: "20px 0" }}>
              ✅ Registration complete!<br/><br/>
              Your account is <strong>pending admin approval</strong>.<br/>
              You'll receive an email once approved.
              <br/><br/>
              <button className="auth-btn" onClick={() => switchMode("login")}>Go to Login</button>
            </p>
          )}

          {/* ===== FORGOT PASSWORD ===== */}
          {mode === "forgot" && step === 1 && (
            <>
              <div className="auth-field">
                <label className="auth-label">Registered Email</label>
                <input className="auth-input" type="email" placeholder="you@email.com"
                  onChange={e => set("email", e.target.value)} />
              </div>
              <button className="auth-btn" onClick={doForgotOTP} disabled={loading}>
                {loading ? "Sending OTP..." : "Send Reset OTP →"}
              </button>
            </>
          )}

          {mode === "forgot" && step === 2 && (
            <>
              <p className="auth-step-info">OTP sent to <strong>{form.email}</strong></p>
              <div className="auth-field">
                <label className="auth-label">OTP Code</label>
                <input className="auth-input" placeholder="6-digit code"
                  onChange={e => set("otp", e.target.value)} />
              </div>
              <div className="auth-field">
                <label className="auth-label">New Password</label>
                <input className="auth-input" type="password" placeholder="New password"
                  onChange={e => set("new_password", e.target.value)} />
              </div>
              <button className="auth-btn" onClick={doResetPassword} disabled={loading}>
                {loading ? "Resetting..." : "Reset Password"}
              </button>
              <button className="auth-btn auth-btn-sec" onClick={() => setStep(1)}>← Back</button>
            </>
          )}

          {mode === "forgot" && step === 3 && (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <p className="auth-step-info">✅ Password reset successfully!</p>
              <br />
              <button className="auth-btn" onClick={() => switchMode("login")}>Back to Login</button>
            </div>
          )}

          {msg && <div className={`auth-msg ${msg.type}`}>{msg.text}</div>}
        </div>
      </div>
    </>
  );
}
