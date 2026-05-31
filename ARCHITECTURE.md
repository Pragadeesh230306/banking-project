# 🏦 NexBank — Full Stack Banking System

## Project Architecture

```
banking-project/
├── backend/
│   ├── app.py              ← Flask API (single file)
│   ├── banking.db          ← SQLite database (auto-created)
│   └── requirements.txt
│
└── frontend/
    └── src/
        ├── api/
        │   └── api.js          ← Axios instance + JWT interceptors
        ├── components/
        │   └── Navbar.jsx      ← Shared navigation bar
        ├── pages/
        │   ├── Login.jsx       ← Login / Register / Forgot Password
        │   ├── Dashboard.jsx   ← Home with balance summary
        │   ├── MyAccount.jsx   ← Account details & balance refresh
        │   ├── AddBeneficiary.jsx ← Add/view beneficiaries
        │   ├── Transfer.jsx    ← OTP-verified money transfer
        │   ├── MiniStatement.jsx ← Transaction history
        │   ├── Loans.jsx       ← Apply loan + pay EMI
        │   └── AdminPanel.jsx  ← Full admin dashboard
        ├── App.jsx             ← Routes + ProtectedRoute guard
        ├── main.jsx
        └── index.css
```

---

## All Bugs Fixed

### 1. Backend/Frontend Connectivity
- `api.js` now has **JWT auto-attach interceptor** — token is sent on every request automatically
- **401 global handler** — auto-redirects to login when token expires
- `BASE_URL` was wrongly imported as default in some pages — now all use `API` instance
- CORS configured with `origins="*"` + `supports_credentials=True`

### 2. JWT Token System
- Token now includes `role` in payload
- Token stored in `localStorage` at login
- All API calls use `Authorization: Bearer <token>` header
- Logout blacklists token in DB

### 3. Admin Panel
- `/admin/users` — view all customers with account details
- `/admin/users/pending` — pending registrations
- `/admin/approve-user/:id` — creates account + emails user account number
- `/admin/reject-user/:id`
- `/admin/loans` — all loans with customer info
- `/admin/approve-loan/:id` — credits loan amount to account + emails user
- `/admin/reject-loan/:id`
- `/admin/apply-penalty` — applies tier-based penalty to all active loans
- `/admin/transactions` — monitor all transactions
- `/admin/stats` — dashboard metrics

### 4. Registration Flow
- User registers → OTP sent to email → verify OTP → status = PENDING
- Admin approves → status = ACTIVE, account created, email sent with account number

### 5. Loan Flow
- User applies → status = PENDING
- Admin approves → loan amount credited + email sent
- User pays EMI → balance deducted, loan updated

### 6. Transfer Flow
- Select beneficiary → enter amount + mode → OTP sent → verify → transfer complete
- IMPS: ₹15 charge, RTGS: ₹25 charge, NEFT: free

---

## Backend API Endpoints

### Public
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/register` | Send OTP to email |
| POST | `/verify-register` | Verify OTP, create PENDING user |
| POST | `/login` | Returns JWT token |
| POST | `/forgot-password` | Send reset OTP |
| POST | `/reset-password` | Reset password with OTP |

### Customer (requires token)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/account` | Get my account |
| POST | `/logout` | Blacklist token |
| POST | `/add-beneficiary` | Add beneficiary |
| GET | `/beneficiaries` | List my beneficiaries |
| POST | `/transfer/initiate` | Start transfer, send OTP |
| POST | `/transfer/verify` | Confirm transfer with OTP |
| GET | `/mini-statement/:acc` | Last 20 transactions |
| POST | `/loan/request` | Apply for loan |
| GET | `/loans` | My loans |
| POST | `/loan/pay-emi` | Pay EMI |

### Admin/Employee (requires EMPLOYEE role token)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/stats` | Dashboard metrics |
| GET | `/admin/users` | All customers |
| GET | `/admin/users/pending` | Pending approvals |
| POST | `/admin/approve-user/:id` | Approve + create account |
| POST | `/admin/reject-user/:id` | Reject user |
| GET | `/admin/loans` | All loans |
| POST | `/admin/approve-loan/:id` | Approve loan |
| POST | `/admin/reject-loan/:id` | Reject loan |
| POST | `/admin/apply-penalty` | Apply penalty |
| GET | `/admin/transactions` | All transactions |

---

## Setup Instructions

### Backend
```bash
cd backend
pip install -r requirements.txt
python app.py
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Default Admin Login
```
Email:    admin@bank.com
Password: admin123
```

---

## Tier System
| Tier | Income Range | Loan Interest Rate | Penalty Rate |
|------|-------------|-------------------|--------------|
| SILVER | < ₹3L | 12% | 5% |
| GOLD | ₹3L–₹7L | 10% | 4% |
| PLATINUM | ₹7L–₹15L | 8% | 3% |
| DIAMOND | > ₹15L | 6% | 2% |

---

## Email Notifications Sent
1. **OTP for registration** — on `/register`
2. **Account approval** — includes account number, tier, opening balance
3. **Loan approval** — includes loan details, EMI, total payable
4. **Transfer OTP** — for each fund transfer
5. **Password reset OTP**
