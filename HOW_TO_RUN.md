# 🚀 How to Run NexBank

## Complete File Structure (after setup)

```
banking-project/
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   └── Procfile              ← for Render deployment
│
└── frontend/
    ├── index.html            ← Vite entry point
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── api/
        │   └── api.js
        ├── components/
        │   └── Navbar.jsx
        └── pages/
            ├── Login.jsx
            ├── Dashboard.jsx
            ├── MyAccount.jsx
            ├── AddBeneficiary.jsx
            ├── Transfer.jsx
            ├── MiniStatement.jsx
            ├── Loans.jsx
            └── AdminPanel.jsx
```

---

## Step 1 — Backend Setup

### Requirements
- Python 3.9 or higher
- pip

### Commands
```bash
# 1. Go into backend folder
cd banking-project/backend

# 2. (Optional but recommended) create a virtual environment
python -m venv venv

# On Windows:
venv\Scripts\activate

# On Mac/Linux:
source venv/bin/activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Run the server
python app.py
```

Backend will start at: **http://localhost:10000**

The `banking.db` SQLite file is created automatically on first run.
The default admin account (`admin@bank.com / admin123`) is also created automatically.

---

## Step 2 — Frontend Setup

### Requirements
- Node.js 18 or higher
- npm

### Commands
```bash
# 1. Go into frontend folder
cd banking-project/frontend

# 2. Install npm packages
npm install

# 3. Start the dev server
npm run dev
```

Frontend will start at: **http://localhost:5173**

---

## Step 3 — Connect Frontend to Your Backend

Open `frontend/src/api/api.js` and make sure the `baseURL` points to your backend:

```js
// For local development:
baseURL: "http://localhost:10000"

// For your deployed Render backend:
baseURL: "https://banking-backend-cpa6.onrender.com"
```

---

## Step 4 — Test the App

### Admin Login
```
Email:    admin@bank.com
Password: admin123
```

### Customer Flow (full test)
1. Go to `http://localhost:5173`
2. Click **Register** → fill form → OTP arrives in email → verify
3. Log in as admin → go to **Pending** tab → approve the user
4. Log back in as the customer → you'll see your account number + ₹10,000 opening balance
5. Add a beneficiary, do a transfer (OTP sent to email), check mini statement
6. Apply for a loan → admin approves it → amount credited → pay EMI

---

## Email Setup (Gmail)

The backend uses Gmail SMTP. The credentials in `app.py` are already configured.
If you want to use your own Gmail:

1. Go to Google Account → Security → Enable 2-Step Verification
2. Go to App Passwords → generate a new password for "Mail"
3. Open `backend/app.py` and replace:
```python
app.config['MAIL_USERNAME'] = 'your-email@gmail.com'
app.config['MAIL_PASSWORD'] = 'your-app-password'
app.config['MAIL_DEFAULT_SENDER'] = 'your-email@gmail.com'
```

---

## Deploying Backend to Render (already deployed)

Your backend is already live at: `https://banking-backend-cpa6.onrender.com`

If you need to redeploy:
1. Push `backend/` folder to a GitHub repo
2. Create a new Web Service on render.com
3. Set **Build Command**: `pip install -r requirements.txt`
4. Set **Start Command**: `gunicorn app:app`
5. Set environment variable `SECRET_KEY` to any random string

---

## Deploying Frontend to Vercel or Netlify

```bash
cd frontend
npm run build
# Upload the generated `dist/` folder to Vercel/Netlify
```

Or connect your GitHub repo and set:
- **Build command**: `npm run build`
- **Publish directory**: `dist`

---

## Default Accounts Summary

| Role | Email | Password |
|------|-------|----------|
| Admin / Employee | admin@bank.com | admin123 |
| (Register new customers via the app) | — | — |

---

## Tier System Quick Reference

| Tier | Annual Income | Loan Rate | Penalty Rate |
|------|--------------|-----------|--------------|
| SILVER | Below ₹3 Lakh | 12% p.a. | 5% |
| GOLD | ₹3L – ₹7L | 10% p.a. | 4% |
| PLATINUM | ₹7L – ₹15L | 8% p.a. | 3% |
| DIAMOND | Above ₹15L | 6% p.a. | 2% |

---

## Common Issues & Fixes

| Problem | Fix |
|---------|-----|
| `CORS error` in browser | Make sure backend is running and `baseURL` in `api.js` is correct |
| `ModuleNotFoundError: flask_mail` | Run `pip install flask-mail` |
| `npm install` fails | Make sure Node.js ≥ 18 is installed |
| OTP not arriving | Check Gmail app password config; OTP also prints to terminal as `[OTP] email => 123456` |
| Login says "Account not active" | Admin needs to approve the user first from the Admin Panel |
| Render backend sleeps | Free Render services sleep after 15 min. First request takes ~30s to wake up |
