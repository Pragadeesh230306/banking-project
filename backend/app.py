from flask import Flask, request, jsonify
import sqlite3
import jwt
import datetime
import random
import time
from datetime import timedelta
from flask_mail import Mail, Message
from flask_cors import CORS
import threading

app = Flask(__name__)
CORS(app, origins="*", supports_credentials=True)

DB = "banking.db"
SECRET_KEY = "mysecretkey123"

# ================= EMAIL CONFIG =================
app.config['MAIL_SERVER'] = 'smtp.gmail.com'
app.config['MAIL_PORT'] = 587
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = 'pragdeezzh230306@gmail.com'
app.config['MAIL_PASSWORD'] = 'nzuu zcih rcsi omqh'
app.config['MAIL_DEFAULT_SENDER'] = 'pragdeezzh230306@gmail.com'

mail = Mail(app)

# ================= IN-MEMORY STORES =================
otp_store = {}
pending_users = {}
transfer_otp_store = {}
pending_transfer = {}

# ================= DB =================
def get_db():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    return conn

# ================= JWT =================
def generate_token(user_id, email, role):
    payload = {
        "user_id": user_id,
        "email": email,
        "role": role,
        "exp": datetime.datetime.utcnow() + timedelta(hours=8)
    }
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")

def verify_token(token):
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
    except:
        return None

def get_current_user():
    auth = request.headers.get("Authorization")
    if not auth:
        return None
    try:
        parts = auth.split(" ")
        token = parts[1] if len(parts) == 2 else parts[0]

        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM token_blacklist WHERE token=?", (token,))
        if cursor.fetchone():
            conn.close()
            return None
        conn.close()
        return verify_token(token)
    except Exception as e:
        print("AUTH ERROR:", e)
        return None

# ================= DB INIT =================
def init_db():
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        user_id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        email TEXT UNIQUE,
        phone TEXT,
        password TEXT,
        income REAL,
        tier TEXT,
        role TEXT DEFAULT 'CUSTOMER',
        status TEXT DEFAULT 'PENDING',
        reset_otp TEXT,
        otp_expiry TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )""")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS accounts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        account_number TEXT UNIQUE,
        account_type TEXT DEFAULT 'SAVINGS',
        account_tier TEXT,
        balance REAL DEFAULT 10000,
        status TEXT DEFAULT 'ACTIVE',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )""")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS beneficiaries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        beneficiary_name TEXT,
        account_number TEXT,
        ifsc_code TEXT
    )""")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        from_account TEXT,
        to_account TEXT,
        amount REAL,
        mode TEXT,
        charge REAL DEFAULT 0,
        status TEXT DEFAULT 'SUCCESS',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )""")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS loans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        account_number TEXT,
        loan_amount REAL,
        interest_rate REAL,
        tenure_months INTEGER,
        emi REAL,
        status TEXT DEFAULT 'PENDING',
        remaining_amount REAL,
        paid_amount REAL DEFAULT 0,
        requested_at TEXT DEFAULT CURRENT_TIMESTAMP
    )""")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS token_blacklist (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        token TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )""")

    conn.commit()
    conn.close()

def get_tier(income):
    income = float(income)
    if income < 300000:
        return "SILVER"
    elif income < 700000:
        return "GOLD"
    elif income < 1500000:
        return "PLATINUM"
    else:
        return "DIAMOND"

def create_admin():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE email='admin@bank.com'")
    if not cursor.fetchone():
        cursor.execute("""
        INSERT INTO users(name,email,phone,password,income,tier,role,status,created_at)
        VALUES (?,?,?,?,?,?,?,?,?)
        """, ("Admin","admin@bank.com","9999999999","admin123",
              9999999,"DIAMOND","EMPLOYEE","ACTIVE",
              datetime.datetime.utcnow().isoformat()))
        conn.commit()
    conn.close()

init_db()
create_admin()

# =========================================================
# REGISTER — sends OTP, stores pending user
# =========================================================
@app.route("/register", methods=["POST"])
def register():
    data = request.json
    email = data.get("email","").strip().lower()

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT user_id FROM users WHERE email=?", (email,))
    if cursor.fetchone():
        conn.close()
        return jsonify({"error": "Email already registered"}), 400
    conn.close()

    otp = str(random.randint(100000, 999999))
    otp_store[email] = {
        "otp": otp,
        "expiry": datetime.datetime.utcnow() + timedelta(minutes=10)
    }
    pending_users[email] = data

    try:
        msg = Message("OTP - Bank Registration", recipients=[email])
        msg.body = f"Your OTP for bank registration is: {otp}\nValid for 10 minutes."
        mail.send(msg)
    except Exception as e:
        print("MAIL ERROR:", e)

    print(f"[OTP] {email} => {otp}")
    return jsonify({"message": "OTP sent to email"})

# =========================================================
# VERIFY REGISTER OTP
# =========================================================
@app.route("/verify-register", methods=["POST"])
def verify_register():
    data = request.json
    email = data.get("email","").strip().lower()
    otp = data.get("otp","").strip()

    if email not in otp_store:
        return jsonify({"error": "OTP not requested"}), 400

    record = otp_store[email]
    if datetime.datetime.utcnow() > record["expiry"]:
        del otp_store[email]
        return jsonify({"error": "OTP expired"}), 400

    if record["otp"] != otp:
        return jsonify({"error": "Invalid OTP"}), 400

    user = pending_users[email]
    tier = get_tier(user.get("income", 0))

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO users(name,email,phone,password,income,tier,role,status,created_at)
        VALUES (?,?,?,?,?,?,'CUSTOMER','PENDING',?)
    """, (user["name"], email, user["phone"], user["password"],
          user["income"], tier, datetime.datetime.utcnow().isoformat()))
    conn.commit()
    conn.close()

    del otp_store[email]
    del pending_users[email]

    return jsonify({"message": "Registration successful. Waiting for admin approval.", "tier": tier})

# =========================================================
# LOGIN
# =========================================================
@app.route("/login", methods=["POST"])
def login():
    data = request.json
    email = data.get("email","").strip().lower()
    password = data.get("password","")

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE email=?", (email,))
    user = cursor.fetchone()
    conn.close()

    if not user or user["password"] != password:
        return jsonify({"error": "Invalid credentials"}), 401

    if user["status"] == "PENDING":
        return jsonify({"error": "Account pending admin approval"}), 403
    if user["status"] == "REJECTED":
        return jsonify({"error": "Account was rejected"}), 403
    if user["status"] != "ACTIVE":
        return jsonify({"error": "Account not active"}), 403

    token = generate_token(user["user_id"], user["email"], user["role"])

    return jsonify({
        "token": token,
        "role": user["role"].upper(),
        "user_id": user["user_id"],
        "name": user["name"],
        "email": user["email"]
    })

# =========================================================
# LOGOUT
# =========================================================
@app.route("/logout", methods=["POST"])
def logout():
    auth = request.headers.get("Authorization")
    if not auth:
        return jsonify({"error": "Token missing"}), 401
    token = auth.split(" ")[-1]
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("INSERT INTO token_blacklist(token) VALUES (?)", (token,))
    conn.commit()
    conn.close()
    return jsonify({"message": "Logged out"})

# =========================================================
# GET MY ACCOUNT
# =========================================================
@app.route("/account", methods=["GET"])
def account():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT a.*, u.name, u.email, u.tier as user_tier
        FROM accounts a
        JOIN users u ON a.user_id = u.user_id
        WHERE a.user_id=?
    """, (user["user_id"],))
    acc = cursor.fetchone()
    conn.close()

    if not acc:
        return jsonify({"error": "No account found"}), 404

    return jsonify(dict(acc))

# =========================================================
# FORGOT PASSWORD — sends OTP
# =========================================================
@app.route("/forgot-password", methods=["POST"])
def forgot_password():
    data = request.json
    email = data.get("email","").strip().lower()

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE email=?", (email,))
    user = cursor.fetchone()
    conn.close()

    if not user:
        return jsonify({"error": "Email not found"}), 404

    otp = str(random.randint(100000, 999999))
    expiry = (datetime.datetime.utcnow() + timedelta(minutes=10)).isoformat()

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("UPDATE users SET reset_otp=?, otp_expiry=? WHERE email=?",
                   (otp, expiry, email))
    conn.commit()
    conn.close()

    try:
        msg = Message("Password Reset OTP", recipients=[email])
        msg.body = f"Your OTP for password reset: {otp}\nValid for 10 minutes."
        mail.send(msg)
    except Exception as e:
        print("MAIL ERROR:", e)

    print(f"[RESET OTP] {email} => {otp}")
    return jsonify({"message": "OTP sent to email"})

# =========================================================
# RESET PASSWORD
# =========================================================
@app.route("/reset-password", methods=["POST"])
def reset_password():
    data = request.json
    email = data.get("email","").strip().lower()
    otp_input = data.get("otp","").strip()
    new_password = data.get("new_password","")

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE email=?", (email,))
    user = cursor.fetchone()

    if not user:
        conn.close()
        return jsonify({"error": "User not found"}), 404

    if user["reset_otp"] != otp_input:
        conn.close()
        return jsonify({"error": "Invalid OTP"}), 400

    expiry = datetime.datetime.fromisoformat(user["otp_expiry"])
    if datetime.datetime.utcnow() > expiry:
        conn.close()
        return jsonify({"error": "OTP expired"}), 400

    cursor.execute("""
        UPDATE users SET password=?, reset_otp=NULL, otp_expiry=NULL WHERE email=?
    """, (new_password, email))
    conn.commit()
    conn.close()
    return jsonify({"message": "Password reset successful"})

# =========================================================
# ADD BENEFICIARY
# =========================================================
@app.route("/add-beneficiary", methods=["POST"])
def add_beneficiary():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    data = request.json
    conn = get_db()
    cursor = conn.cursor()

    # Check if beneficiary already exists
    cursor.execute("""
        SELECT id FROM beneficiaries WHERE user_id=? AND account_number=?
    """, (user["user_id"], data["account_number"]))
    if cursor.fetchone():
        conn.close()
        return jsonify({"error": "Beneficiary already added"}), 400

    cursor.execute("""
        INSERT INTO beneficiaries(user_id,beneficiary_name,account_number,ifsc_code)
        VALUES (?,?,?,?)
    """, (user["user_id"], data["beneficiary_name"],
          data["account_number"], data["ifsc_code"]))
    conn.commit()
    conn.close()
    return jsonify({"message": "Beneficiary added successfully"})

# =========================================================
# GET BENEFICIARIES
# =========================================================
@app.route("/beneficiaries", methods=["GET"])
def get_beneficiaries():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM beneficiaries WHERE user_id=?", (user["user_id"],))
    rows = cursor.fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

# =========================================================
# TRANSFER INITIATE
# =========================================================
@app.route("/transfer/initiate", methods=["POST"])
def initiate_transfer():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    data = request.json
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM accounts WHERE user_id=?", (user["user_id"],))
    sender_acc = cursor.fetchone()

    if not sender_acc:
        conn.close()
        return jsonify({"error": "Sender account not found"}), 404

    cursor.execute("""
        SELECT * FROM beneficiaries WHERE user_id=? AND beneficiary_name=?
    """, (user["user_id"], data["beneficiary_name"]))
    ben = cursor.fetchone()

    if not ben:
        conn.close()
        return jsonify({"error": "Beneficiary not found"}), 404

    # Check receiver account exists
    cursor.execute("SELECT * FROM accounts WHERE account_number=?", (ben["account_number"],))
    receiver = cursor.fetchone()
    if not receiver:
        conn.close()
        return jsonify({"error": "Receiver account not found"}), 404

    amount = float(data["amount"])
    mode = data.get("mode", "NEFT").upper()
    charge = 15 if mode == "IMPS" else (25 if mode == "RTGS" else 0)
    total = amount + charge

    if sender_acc["balance"] < total:
        conn.close()
        return jsonify({"error": f"Insufficient balance. Need ₹{total}, have ₹{sender_acc['balance']}"}), 400

    conn.close()

    otp = str(random.randint(100000, 999999))
    transfer_otp_store[user["email"]] = {
        "otp": otp,
        "expiry": datetime.datetime.utcnow() + timedelta(minutes=5)
    }
    pending_transfer[user["email"]] = {
        "from": sender_acc["account_number"],
        "to": ben["account_number"],
        "amount": amount,
        "mode": mode,
        "charge": charge,
        "total": total,
        "transfer_id": str(random.randint(10000, 99999))
    }

    try:
        msg = Message("Transfer OTP", recipients=[user["email"]])
        msg.body = f"OTP for ₹{amount} transfer: {otp}\nValid 5 minutes."
        mail.send(msg)
    except Exception as e:
        print("MAIL ERROR:", e)

    print(f"[TRANSFER OTP] {user['email']} => {otp}")
    t = pending_transfer[user["email"]]
    return jsonify({"message": "OTP sent", "transfer_id": t["transfer_id"],
                    "charge": charge, "total": total})

# =========================================================
# TRANSFER VERIFY
# =========================================================
@app.route("/transfer/verify", methods=["POST"])
def verify_transfer():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    email = user["email"]
    otp = request.json.get("otp","").strip()

    if email not in transfer_otp_store:
        return jsonify({"error": "No pending transfer"}), 400

    rec = transfer_otp_store[email]
    if datetime.datetime.utcnow() > rec["expiry"]:
        del transfer_otp_store[email]
        return jsonify({"error": "OTP expired"}), 400

    if rec["otp"] != otp:
        return jsonify({"error": "Invalid OTP"}), 400

    t = pending_transfer[email]
    conn = get_db()
    cursor = conn.cursor()

    try:
        cursor.execute("SELECT balance FROM accounts WHERE account_number=?", (t["from"],))
        sender = cursor.fetchone()
        if sender["balance"] < t["total"]:
            conn.close()
            return jsonify({"error": "Insufficient balance"}), 400

        cursor.execute("UPDATE accounts SET balance=balance-? WHERE account_number=?",
                       (t["total"], t["from"]))
        cursor.execute("UPDATE accounts SET balance=balance+? WHERE account_number=?",
                       (t["amount"], t["to"]))
        cursor.execute("""
            INSERT INTO transactions(from_account,to_account,amount,mode,charge,status,created_at)
            VALUES (?,?,?,?,?,'SUCCESS',?)
        """, (t["from"], t["to"], t["amount"], t["mode"], t["charge"],
              datetime.datetime.utcnow().isoformat()))

        conn.commit()
        del transfer_otp_store[email]
        del pending_transfer[email]

        return jsonify({"message": f"Transfer of ₹{t['amount']} successful!"})
    except Exception as e:
        conn.rollback()
        return jsonify({"error": str(e)}), 500
    finally:
        conn.close()

# =========================================================
# MINI STATEMENT
# =========================================================
@app.route("/mini-statement/<acc>", methods=["GET"])
def mini_statement(acc):
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT * FROM transactions
        WHERE from_account=? OR to_account=?
        ORDER BY created_at DESC LIMIT 20
    """, (acc, acc))
    rows = cursor.fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

# =========================================================
# LOAN REQUEST
# =========================================================
@app.route("/loan/request", methods=["POST"])
def loan_request():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    data = request.json
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM accounts WHERE user_id=?", (user["user_id"],))
    acc = cursor.fetchone()

    if not acc:
        conn.close()
        return jsonify({"error": "No account found"}), 404

    amount = float(data["loan_amount"])
    tenure = int(data["tenure_months"])
    tier = acc["account_tier"]

    rates = {"SILVER": 12, "GOLD": 10, "PLATINUM": 8, "DIAMOND": 6}
    rate = rates.get(tier, 12)
    interest = (amount * rate * tenure) / 1200
    total = amount + interest
    emi = round(total / tenure, 2)

    cursor.execute("""
        INSERT INTO loans(user_id,account_number,loan_amount,interest_rate,
                          tenure_months,emi,status,remaining_amount,paid_amount,requested_at)
        VALUES (?,?,?,?,?,?,'PENDING',?,0,?)
    """, (user["user_id"], acc["account_number"], amount, rate,
          tenure, emi, total, datetime.datetime.utcnow().isoformat()))
    conn.commit()
    loan_id = cursor.lastrowid
    conn.close()

    return jsonify({"message": "Loan request submitted. Pending admin approval.",
                    "loan_id": loan_id, "emi": emi, "rate": rate})

# =========================================================
# GET MY LOANS
# =========================================================
@app.route("/loans", methods=["GET"])
def get_loans():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM loans WHERE user_id=? ORDER BY id DESC", (user["user_id"],))
    rows = cursor.fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

# =========================================================
# PAY EMI
# =========================================================
@app.route("/loan/pay-emi", methods=["POST"])
def pay_emi():
    user = get_current_user()
    if not user:
        return jsonify({"error": "Unauthorized"}), 401

    data = request.json
    loan_id = data["loan_id"]
    amount = float(data["amount"])

    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM loans WHERE id=? AND user_id=?",
                   (loan_id, user["user_id"]))
    loan = cursor.fetchone()

    if not loan:
        conn.close()
        return jsonify({"error": "Loan not found"}), 404

    if loan["status"] != "ACTIVE":
        conn.close()
        return jsonify({"error": "Loan not active"}), 400

    cursor.execute("SELECT * FROM accounts WHERE account_number=?", (loan["account_number"],))
    acc = cursor.fetchone()

    if acc["balance"] < amount:
        conn.close()
        return jsonify({"error": "Insufficient balance"}), 400

    new_remaining = max(0, loan["remaining_amount"] - amount)
    new_paid = loan["paid_amount"] + amount
    status = "CLOSED" if new_remaining == 0 else "ACTIVE"

    cursor.execute("UPDATE loans SET remaining_amount=?,paid_amount=?,status=? WHERE id=?",
                   (new_remaining, new_paid, status, loan_id))
    cursor.execute("UPDATE accounts SET balance=balance-? WHERE account_number=?",
                   (amount, loan["account_number"]))

    cursor.execute("""
        INSERT INTO transactions(from_account,to_account,amount,mode,charge,status,created_at)
        VALUES (?,'LOAN_EMI',?,'EMI',0,'SUCCESS',?)
    """, (loan["account_number"], amount, datetime.datetime.utcnow().isoformat()))

    conn.commit()
    conn.close()

    return jsonify({"message": "EMI paid", "remaining": new_remaining, "status": status})

# =========================================================
# ================  ADMIN ENDPOINTS  ======================
# =========================================================

def require_employee(user):
    if not user:
        return False
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT role FROM users WHERE user_id=?", (user["user_id"],))
    u = cursor.fetchone()
    conn.close()
    return u and u["role"].upper() == "EMPLOYEE"

# ADMIN: Get all pending users
@app.route("/admin/users/pending", methods=["GET"])
def admin_pending_users():
    user = get_current_user()
    if not require_employee(user):
        return jsonify({"error": "Unauthorized"}), 403

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE status='PENDING' ORDER BY created_at DESC")
    rows = cursor.fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

# ADMIN: Get all users
@app.route("/admin/users", methods=["GET"])
def admin_all_users():
    user = get_current_user()
    if not require_employee(user):
        return jsonify({"error": "Unauthorized"}), 403

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT u.*, a.account_number, a.balance, a.account_tier, a.status as acc_status
        FROM users u
        LEFT JOIN accounts a ON u.user_id = a.user_id
        WHERE u.role = 'CUSTOMER'
        ORDER BY u.user_id DESC
    """)
    rows = cursor.fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

# ADMIN: Approve user → create account + send email
@app.route("/admin/approve-user/<int:user_id>", methods=["POST"])
def approve_user(user_id):
    admin = get_current_user()
    if not require_employee(admin):
        return jsonify({"error": "Unauthorized"}), 403

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE user_id=?", (user_id,))
    user = cursor.fetchone()

    if not user:
        conn.close()
        return jsonify({"error": "User not found"}), 404

    if user["status"] != "PENDING":
        conn.close()
        return jsonify({"error": "User not pending"}), 400

    # Generate unique account number
    while True:
        acc_no = str(random.randint(1000000000, 9999999999))
        cursor.execute("SELECT id FROM accounts WHERE account_number=?", (acc_no,))
        if not cursor.fetchone():
            break

    cursor.execute("UPDATE users SET status='ACTIVE' WHERE user_id=?", (user_id,))
    cursor.execute("""
        INSERT INTO accounts(user_id,account_number,account_type,account_tier,balance,status,created_at)
        VALUES (?,?,'SAVINGS',?,10000,'ACTIVE',?)
    """, (user_id, acc_no, user["tier"], datetime.datetime.utcnow().isoformat()))
    conn.commit()
    conn.close()

    # Send approval email
    try:
        msg = Message("Your Bank Account is Approved!", recipients=[user["email"]])
        msg.body = f"""Dear {user['name']},

Congratulations! Your bank account has been approved.

Account Details:
- Name: {user['name']}
- Account Number: {acc_no}
- Account Type: SAVINGS
- Account Tier: {user['tier']}
- Opening Balance: ₹10,000

You can now log in and use all banking services.

Thank you,
Bank Team"""
        mail.send(msg)
    except Exception as e:
        print("MAIL ERROR:", e)

    return jsonify({"message": f"User approved. Account {acc_no} created.", "account_number": acc_no})

# ADMIN: Reject user
@app.route("/admin/reject-user/<int:user_id>", methods=["POST"])
def reject_user(user_id):
    admin = get_current_user()
    if not require_employee(admin):
        return jsonify({"error": "Unauthorized"}), 403

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users WHERE user_id=?", (user_id,))
    user = cursor.fetchone()

    if not user:
        conn.close()
        return jsonify({"error": "User not found"}), 404

    cursor.execute("UPDATE users SET status='REJECTED' WHERE user_id=?", (user_id,))
    conn.commit()
    conn.close()

    try:
        msg = Message("Bank Account Application Rejected", recipients=[user["email"]])
        msg.body = f"Dear {user['name']},\n\nUnfortunately your account application was not approved.\n\nBank Team"
        mail.send(msg)
    except Exception as e:
        print("MAIL ERROR:", e)

    return jsonify({"message": "User rejected"})

# ADMIN: Get all loans (pending + active)
@app.route("/admin/loans", methods=["GET"])
def admin_loans():
    admin = get_current_user()
    if not require_employee(admin):
        return jsonify({"error": "Unauthorized"}), 403

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT l.*, u.name, u.email, u.tier
        FROM loans l
        JOIN users u ON l.user_id = u.user_id
        ORDER BY l.id DESC
    """)
    rows = cursor.fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

# ADMIN: Approve loan → credit account + email
@app.route("/admin/approve-loan/<int:loan_id>", methods=["POST"])
def approve_loan(loan_id):
    admin = get_current_user()
    if not require_employee(admin):
        return jsonify({"error": "Unauthorized"}), 403

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT l.*, u.name, u.email FROM loans l
        JOIN users u ON l.user_id = u.user_id
        WHERE l.id=?
    """, (loan_id,))
    loan = cursor.fetchone()

    if not loan or loan["status"] != "PENDING":
        conn.close()
        return jsonify({"error": "Loan not found or not pending"}), 404

    cursor.execute("UPDATE loans SET status='ACTIVE' WHERE id=?", (loan_id,))
    cursor.execute("UPDATE accounts SET balance=balance+? WHERE account_number=?",
                   (loan["loan_amount"], loan["account_number"]))
    cursor.execute("""
        INSERT INTO transactions(from_account,to_account,amount,mode,charge,status,created_at)
        VALUES ('BANK',?,'LOAN_CREDIT','LOAN',0,'SUCCESS',?)
    """, (loan["account_number"], datetime.datetime.utcnow().isoformat()))
    conn.commit()
    conn.close()

    try:
        msg = Message("Loan Approved!", recipients=[loan["email"]])
        msg.body = f"""Dear {loan['name']},

Your loan has been approved and ₹{loan['loan_amount']} has been credited to your account.

Loan Details:
- Loan Amount: ₹{loan['loan_amount']}
- Interest Rate: {loan['interest_rate']}% p.a.
- Tenure: {loan['tenure_months']} months
- Monthly EMI: ₹{loan['emi']}
- Total Repayable: ₹{loan['remaining_amount']}

Bank Team"""
        mail.send(msg)
    except Exception as e:
        print("MAIL ERROR:", e)

    return jsonify({"message": "Loan approved and amount credited"})

# ADMIN: Reject loan
@app.route("/admin/reject-loan/<int:loan_id>", methods=["POST"])
def reject_loan(loan_id):
    admin = get_current_user()
    if not require_employee(admin):
        return jsonify({"error": "Unauthorized"}), 403

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM loans WHERE id=?", (loan_id,))
    loan = cursor.fetchone()
    if not loan:
        conn.close()
        return jsonify({"error": "Loan not found"}), 404

    cursor.execute("UPDATE loans SET status='REJECTED' WHERE id=?", (loan_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": "Loan rejected"})

# ADMIN: Apply penalty to overdue loans by tier
@app.route("/admin/apply-penalty", methods=["POST"])
def apply_penalty():
    admin = get_current_user()
    if not require_employee(admin):
        return jsonify({"error": "Unauthorized"}), 403

    penalty_rates = {"SILVER": 0.05, "GOLD": 0.04, "PLATINUM": 0.03, "DIAMOND": 0.02}
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("""
        SELECT l.*, u.tier FROM loans l
        JOIN users u ON l.user_id = u.user_id
        WHERE l.status = 'ACTIVE'
    """)
    loans = cursor.fetchall()

    count = 0
    total_penalty = 0
    for loan in loans:
        rate = penalty_rates.get(loan["tier"], 0.05)
        penalty = round(loan["remaining_amount"] * rate, 2)
        new_remaining = round(loan["remaining_amount"] + penalty, 2)
        cursor.execute("UPDATE loans SET remaining_amount=? WHERE id=?",
                       (new_remaining, loan["id"]))
        count += 1
        total_penalty += penalty

    conn.commit()
    conn.close()
    return jsonify({"message": f"Penalty applied to {count} loans", "total_penalty": round(total_penalty, 2)})

# ADMIN: All transactions
@app.route("/admin/transactions", methods=["GET"])
def admin_transactions():
    admin = get_current_user()
    if not require_employee(admin):
        return jsonify({"error": "Unauthorized"}), 403

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM transactions ORDER BY created_at DESC LIMIT 100")
    rows = cursor.fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

# ADMIN: Dashboard stats
@app.route("/admin/stats", methods=["GET"])
def admin_stats():
    admin = get_current_user()
    if not require_employee(admin):
        return jsonify({"error": "Unauthorized"}), 403

    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT COUNT(*) as c FROM users WHERE role='CUSTOMER'")
    total_users = cursor.fetchone()["c"]

    cursor.execute("SELECT COUNT(*) as c FROM users WHERE status='PENDING'")
    pending_users_count = cursor.fetchone()["c"]

    cursor.execute("SELECT COUNT(*) as c FROM loans WHERE status='PENDING'")
    pending_loans = cursor.fetchone()["c"]

    cursor.execute("SELECT COUNT(*) as c FROM loans WHERE status='ACTIVE'")
    active_loans = cursor.fetchone()["c"]

    cursor.execute("SELECT SUM(balance) as s FROM accounts")
    total_balance = cursor.fetchone()["s"] or 0

    cursor.execute("SELECT COUNT(*) as c FROM transactions")
    total_txns = cursor.fetchone()["c"]

    conn.close()
    return jsonify({
        "total_users": total_users,
        "pending_users": pending_users_count,
        "pending_loans": pending_loans,
        "active_loans": active_loans,
        "total_balance": round(total_balance, 2),
        "total_transactions": total_txns
    })

# =========================================================
# ADMIN: Add / Deduct balance from any user account
# =========================================================
@app.route("/admin/adjust-balance", methods=["POST"])
def admin_adjust_balance():
    admin = get_current_user()
    if not require_employee(admin):
        return jsonify({"error": "Unauthorized"}), 403

    data = request.json
    account_number = data.get("account_number", "").strip()
    amount = float(data.get("amount", 0))
    action = data.get("action", "CREDIT").upper()   # "CREDIT" or "DEBIT"
    note = data.get("note", "Admin adjustment").strip()

    if not account_number:
        return jsonify({"error": "Account number required"}), 400
    if amount <= 0:
        return jsonify({"error": "Amount must be greater than 0"}), 400
    if action not in ("CREDIT", "DEBIT"):
        return jsonify({"error": "Action must be CREDIT or DEBIT"}), 400

    conn = get_db()
    cursor = conn.cursor()

    # Verify account exists and get current balance + user info
    cursor.execute("""
        SELECT a.*, u.name, u.email
        FROM accounts a
        JOIN users u ON a.user_id = u.user_id
        WHERE a.account_number = ?
    """, (account_number,))
    acc = cursor.fetchone()

    if not acc:
        conn.close()
        return jsonify({"error": "Account not found"}), 404

    if action == "DEBIT" and acc["balance"] < amount:
        conn.close()
        return jsonify({"error": f"Insufficient balance. Account has ₹{acc['balance']}"}), 400

    # Apply adjustment
    if action == "CREDIT":
        new_balance = acc["balance"] + amount
        cursor.execute("UPDATE accounts SET balance = balance + ? WHERE account_number = ?",
                       (amount, account_number))
    else:
        new_balance = acc["balance"] - amount
        cursor.execute("UPDATE accounts SET balance = balance - ? WHERE account_number = ?",
                       (amount, account_number))

    # Log as a transaction
    from_acc = "ADMIN_CREDIT" if action == "CREDIT" else account_number
    to_acc   = account_number if action == "CREDIT" else "ADMIN_DEBIT"

    cursor.execute("""
        INSERT INTO transactions(from_account, to_account, amount, mode, charge, status, created_at)
        VALUES (?, ?, ?, ?, 0, 'SUCCESS', ?)
    """, (from_acc, to_acc, amount, f"ADMIN_{action}", datetime.datetime.utcnow().isoformat()))

    conn.commit()
    conn.close()

    # Email the user
    try:
        msg = Message(
            f"Account {action.capitalize()} — ₹{amount:,.2f}",
            recipients=[acc["email"]]
        )
        msg.body = f"""Dear {acc['name']},

Your account has been updated by the bank.

Transaction Details:
- Type: {action}
- Amount: ₹{amount:,.2f}
- Note: {note}
- New Balance: ₹{new_balance:,.2f}
- Account: {account_number}

If you have any questions please contact support.

NexBank Team"""
        mail.send(msg)
    except Exception as e:
        print("MAIL ERROR:", e)

    return jsonify({
        "message": f"₹{amount:,.2f} {action.lower()}ed successfully",
        "account_number": account_number,
        "holder": acc["name"],
        "previous_balance": round(acc["balance"], 2),
        "new_balance": round(new_balance, 2),
        "action": action
    })


# ADMIN: Get a specific user's account (for the balance adjustment form lookup)
@app.route("/admin/lookup-account", methods=["GET"])
def admin_lookup_account():
    admin = get_current_user()
    if not require_employee(admin):
        return jsonify({"error": "Unauthorized"}), 403

    account_number = request.args.get("account_number", "").strip()
    if not account_number:
        return jsonify({"error": "account_number query param required"}), 400

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT a.account_number, a.balance, a.account_tier, a.status,
               u.name, u.email, u.tier
        FROM accounts a
        JOIN users u ON a.user_id = u.user_id
        WHERE a.account_number = ?
    """, (account_number,))
    acc = cursor.fetchone()
    conn.close()

    if not acc:
        return jsonify({"error": "Account not found"}), 404

    return jsonify(dict(acc))


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=10000, debug=True)

