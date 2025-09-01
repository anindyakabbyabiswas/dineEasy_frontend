#!/usr/bin/env python
# ── seed_admin.py ─────────────────────────────────────────────────────────
"""
Create an initial “super-admin” employee with password auth.
Idempotent: re-running will NOT duplicate rows.
"""

from datetime import datetime
from getpass import getpass

from passlib.context import CryptContext
from sqlalchemy import create_engine, text

# ── EDIT THESE THREE LINES ONLY ──────────────────────────────────────────
DATABASE_URL = "mysql+pymysql://root:jhothi1234@localhost:3306/dineEasy"
ADMIN_ID     = "EMP0000000001"
ADMIN_EMAIL  = "admin@example.com"
# ─────────────────────────────────────────────────────────────────────────

pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")
engine  = create_engine(DATABASE_URL, future=True)

def main() -> None:
    print("🔐  DineEasy — create initial admin account")
    raw_pwd = getpass("Enter password for admin user: ").strip()
    if not raw_pwd:
        print("❌  Empty password, aborting.")
        return

    pass_hash = pwd_ctx.hash(raw_pwd)

    with engine.begin() as conn:  # AUTOCOMMIT on success
        # 1) USER ----------------------------------------------------------
        conn.execute(
            text(
                """
                INSERT IGNORE INTO User (user_id, name, email, user_type)
                VALUES (:uid, 'Super Admin', :email, 'employee')
                """
            ),
            {"uid": ADMIN_ID, "email": ADMIN_EMAIL},
        )

        # 2) USER_CREDENTIALS ---------------------------------------------
        conn.execute(
            text(
                """
                INSERT IGNORE INTO User_Credentials (user_id, auth_type, locked)
                VALUES (:uid, 'pass', 0)
                """
            ),
            {"uid": ADMIN_ID},
        )

        # fetch credential_id (guaranteed now)
        cred_id = conn.execute(
            text(
                """
                SELECT credential_id FROM User_Credentials
                WHERE user_id = :uid AND auth_type = 'pass'
                """
            ),
            {"uid": ADMIN_ID},
        ).scalar_one()

        # 3) USER_CREDENTIALS_PASSWORD ------------------------------------
        conn.execute(
            text(
                """
                INSERT IGNORE INTO User_Credentials_Password
                (credential_id, pass_hash)
                VALUES (:cid, :phash)
                """
            ),
            {"cid": cred_id, "phash": pass_hash},
        )

        # 4) EMPLOYEE ------------------------------------------------------
        conn.execute(
            text(
                """
                INSERT IGNORE INTO Employee
                (user_id, employee_type, NID, address,
                 hire_date, DOB, status, hired_by)
                VALUES
                (:uid, 'admin', 'NID-ADMIN', 'Head Office',
                 :hire_date, '1990-01-01', 'active', NULL)
                """
            ),
            {"uid": ADMIN_ID, "hire_date": datetime.utcnow()},
        )

    print("✅  Admin user seeded successfully!")

if __name__ == "__main__":
    main()
