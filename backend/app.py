
import sqlite3
from flask import Flask, request, jsonify, session
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
import sqlite3
import uuid
import os
import hmac
from datetime import datetime, timezone, timedelta


app = Flask(__name__)

app.secret_key = os.environ.get("FLASK_SECRET_KEY")

app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=False,
    PERMANENT_SESSION_LIFETIME=timedelta(hours=2)
)

CORS(
    app,
    origins=["http://localhost:5173"],
    supports_credentials=True
)

DB_NAME = "scholarship.db"


# DATABASE CONNECTION
def get_db():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn


# INITIALIZE DATABASE
def initialize_database():
    conn = get_db()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS users (
            userId TEXT PRIMARY KEY,
            fullName TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            mobile TEXT NOT NULL,
            passwordHash TEXT NOT NULL,
            createdAt TEXT NOT NULL
        )
    """)

    conn.execute("""
        CREATE TABLE IF NOT EXISTS applications (
            applicationId TEXT PRIMARY KEY,
            studentName TEXT NOT NULL,
            email TEXT NOT NULL,
            scholarshipName TEXT NOT NULL,
            course TEXT NOT NULL,
            status TEXT NOT NULL,
            submittedAt TEXT NOT NULL
        )
    """)

    conn.commit()
    conn.close()


# HEALTH CHECK
@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "message": "Scholarship Portal API is running!"
    })


# STUDENT REGISTRATION
@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}

    full_name = data.get("fullName", "").strip()
    email = data.get("email", "").strip().lower()
    mobile = data.get("mobile", "").strip()
    password = data.get("password", "")
    confirm_password = data.get("confirmPassword", "")

    if not all([full_name, email, mobile, password, confirm_password]):
        return jsonify({
            "message": "All fields are required."
        }), 400

    if password != confirm_password:
        return jsonify({
            "message": "Passwords do not match."
        }), 400

    if len(password) < 8:
        return jsonify({
            "message": "Password must contain at least 8 characters."
        }), 400

    if len(mobile) < 10 or len(mobile) > 15:
        return jsonify({
            "message": "Enter a valid mobile number."
        }), 400

    password_hash = generate_password_hash(password)

    user = {
        "userId": str(uuid.uuid4()),
        "fullName": full_name,
        "email": email,
        "mobile": mobile,
        "passwordHash": password_hash,
        "createdAt": datetime.now(timezone.utc).isoformat()
    }

    conn = get_db()

    try:
        conn.execute("""
            INSERT INTO users
            (userId, fullName, email, mobile, passwordHash, createdAt)
            VALUES (?, ?, ?, ?, ?, ?)
        """, tuple(user.values()))

        conn.commit()

        return jsonify({
            "message": "Account created successfully!",
            "user": {
                "userId": user["userId"],
                "fullName": user["fullName"],
                "email": user["email"]
            }
        }), 201

    except sqlite3.IntegrityError:
        return jsonify({
            "message": "An account with this email already exists."
        }), 409

    finally:
        conn.close()


# STUDENT LOGIN
@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({
            "message": "Email and password are required."
        }), 400

    conn = get_db()

    user = conn.execute(
        "SELECT * FROM users WHERE email = ?",
        (email,)
    ).fetchone()

    conn.close()

    if user is None or not check_password_hash(
        user["passwordHash"], password
    ):
        return jsonify({
            "message": "Invalid email or password."
        }), 401

    session.clear()
    session.permanent = True
    session["user_id"] = user["userId"]
    session["user_email"] = user["email"]
    session["user_name"] = user["fullName"]

    return jsonify({
        "message": "Login successful!",
        "user": {
            "userId": user["userId"],
            "fullName": user["fullName"],
            "email": user["email"]
        }
    }), 200
    
 
# STUDENT SESSION VERIFICATION
@app.route("/api/student/session", methods=["GET"])
def student_session():

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "authenticated": False,
            "message": "Student login required."
        }), 401

    conn = get_db()

    user = conn.execute(
        "SELECT userId, fullName, email FROM users WHERE userId = ?",
        (user_id,)
    ).fetchone()

    conn.close()

    if user is None:
        session.clear()
        return jsonify({
            "authenticated": False,
            "message": "Student account not found."
        }), 401

    return jsonify({
        "authenticated": True,
        "user": dict(user)
    }), 200
   

# STUDENT LOGOUT
@app.route("/api/student/logout", methods=["POST"])
def student_logout():

    if not session.get("user_id"):
        return jsonify({
            "message": "Student login required."
        }), 401

    session.clear()

    return jsonify({
        "message": "Student logged out successfully."
    }), 200





# ADMIN LOGIN
@app.route("/api/admin/login", methods=["POST"])
def admin_login():
    data = request.get_json(silent=True) or {}

    username = data.get("username", "")
    password = data.get("password", "")

    expected_username = os.environ.get("ADMIN_USERNAME")
    expected_password = os.environ.get("ADMIN_PASSWORD")

    if not expected_username or not expected_password:
        return jsonify({
            "message": "Admin credentials are not configured."
        }), 503

    if not isinstance(username, str) or not isinstance(password, str):
        return jsonify({
            "message": "Invalid credentials."
        }), 401

    username_valid = hmac.compare_digest(
        username, expected_username
    )
    password_valid = hmac.compare_digest(
        password, expected_password
    )

    if not username_valid or not password_valid:
        return jsonify({
            "message": "Invalid admin username or password."
        }), 401

    session.clear()
    session.permanent = True
    session["is_admin"] = True

    return jsonify({
        "message": "Admin login successful!"
    }), 200


# ADMIN LOGOUT
@app.route("/api/admin/logout", methods=["POST"])
def admin_logout():

    if not session.get("is_admin"):
        return jsonify({
            "message": "Admin login required."
        }), 401

    session.clear()

    return jsonify({
        "message": "Admin logged out successfully."
    }), 200


# SUBMIT SCHOLARSHIP APPLICATION
@app.route("/api/applications", methods=["POST"])
def submit_application():

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "message": "Please login before submitting an application."
        }), 401

    data = request.get_json(silent=True) or {}

    scholarship_name = data.get("scholarshipName")
    course = data.get("course")

    if not scholarship_name or not course:
        return jsonify({
            "message": "Scholarship and course are required."
        }), 400

    conn = get_db()

    user = conn.execute("""
        SELECT fullName, email
        FROM users
        WHERE userId = ?
    """, (user_id,)).fetchone()

    if user is None:
        session.clear()
        conn.close()

        return jsonify({
            "message": "Invalid session. Please login again."
        }), 401

    application = {
        "applicationId": str(uuid.uuid4()),
        "studentName": user["fullName"],
        "email": user["email"],
        "scholarshipName": scholarship_name,
        "course": course,
        "status": "Submitted",
        "submittedAt": datetime.now(timezone.utc).isoformat()
    }

    conn.execute("""
        INSERT INTO applications
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, tuple(application.values()))

    conn.commit()
    conn.close()

    return jsonify({
        "message": "Application submitted successfully!",
        "application": application
    }), 201


# ADMIN: DISPLAY ALL APPLICATIONS
@app.route("/api/applications", methods=["GET"])
def list_applications():

    if not session.get("is_admin"):
        return jsonify({
            "message": "Admin login required."
        }), 401

    conn = get_db()

    rows = conn.execute(
        "SELECT * FROM applications ORDER BY submittedAt DESC"
    ).fetchall()

    conn.close()

    return jsonify({
        "totalApplications": len(rows),
        "applications": [dict(row) for row in rows]
    }), 200


# STUDENT APPLICATION TRACKING
@app.route("/api/my-applications", methods=["GET"])
def my_applications():

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "message": "Please login to view your applications."
        }), 401

    conn = get_db()

    user = conn.execute(
        "SELECT email FROM users WHERE userId = ?",
        (user_id,)
    ).fetchone()

    if user is None:
        session.clear()
        conn.close()

        return jsonify({
            "message": "Invalid session. Please login again."
        }), 401

    rows = conn.execute("""
        SELECT applicationId, studentName, scholarshipName,
               course, status, submittedAt
        FROM applications
        WHERE LOWER(email) = ?
        ORDER BY submittedAt DESC
    """, (user["email"].lower(),)).fetchall()

    conn.close()

    return jsonify({
        "totalApplications": len(rows),
        "applications": [dict(row) for row in rows]
    }), 200


# ADMIN: APPROVE OR REJECT APPLICATION
@app.route("/api/applications/<application_id>/status", methods=["PUT"])
def update_status(application_id):

    if not session.get("is_admin"):
        return jsonify({
            "message": "Admin login required."
        }), 401

    data = request.get_json(silent=True) or {}
    status = data.get("status")

    if status not in ["Approved", "Rejected"]:
        return jsonify({
            "message": "Invalid status."
        }), 400

    conn = get_db()

    cursor = conn.execute(
        "UPDATE applications SET status = ? WHERE applicationId = ?",
        (status, application_id)
    )

    conn.commit()
    updated = cursor.rowcount
    conn.close()

    if updated == 0:
        return jsonify({
            "message": "Application not found."
        }), 404

    return jsonify({
        "message": "Application status updated!",
        "status": status
    }), 200
    

# ADMIN SESSION VERIFICATION
@app.route("/api/admin/session", methods=["GET"])
def admin_session():

    if not session.get("is_admin"):
        return jsonify({
            "authenticated": False,
            "message": "Admin login required."
        }), 401

    return jsonify({
        "authenticated": True,
        "message": "Admin session is active."
    }), 200

    
    
# RUN SERVER
if __name__ == "__main__":
    initialize_database()
    app.run(debug=True, port=5000)
