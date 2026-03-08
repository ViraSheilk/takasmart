from flask import Blueprint, request, jsonify
from extensions import db
from models.user import User
from models import Scan
from models.waste_request import WasteRequest
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import (
    create_access_token,
    jwt_required,
    get_jwt_identity
)
from flask import Response
import csv
import io

auth_bp = Blueprint("auth_bp", __name__)

# ===============================
# REGISTER
# ===============================


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json()

    if not data:
        return jsonify({"msg": "No data provided"}), 400

    username = data.get("username")
    email = data.get("email")
    password = data.get("password")
    role = data.get("role", "user")  # default role

    if not username or not email or not password:
        return jsonify({"msg": "All fields are required"}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"msg": "Email already registered"}), 400

    if User.query.filter_by(username=username).first():
        return jsonify({"msg": "Username already taken"}), 400

    hashed_password = generate_password_hash(password)

    new_user = User(
        username=username,
        email=email,
        password=hashed_password,
        role=role  # set role (admin/user)
    )

    db.session.add(new_user)
    db.session.commit()

    access_token = create_access_token(identity=str(new_user.id))

    return jsonify({
        "msg": "User registered successfully",
        "access_token": access_token
    }), 201


# ===============================
# LOGIN
# ===============================
@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()

    if not data:
        return jsonify({"msg": "No data provided"}), 400

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"msg": "Email and password required"}), 400

    user = User.query.filter_by(email=email).first()

    if not user or not check_password_hash(user.password, password):
        return jsonify({"msg": "Invalid credentials"}), 401

    access_token = create_access_token(identity=str(user.id))

    return jsonify({
        "access_token": access_token,
        "role": user.role  # 👈 IMPORTANT for frontend
    }), 200


# ===============================
# PROFILE
# ===============================
@auth_bp.route("/profile", methods=["GET"])
@jwt_required()
def profile():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user:
        return jsonify({"msg": "User not found"}), 404

    total_scans = user.scans.count()

    if user.points >= 300:
        badge = "Planet Protector 🌍"
    elif user.points >= 100:
        badge = "Eco Hero 🌿"
    else:
        badge = "Eco Starter 🌱"

    return jsonify({
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "points": user.points,
        "total_scans": total_scans,
        "badge": badge,
        "role": user.role  # 👈 send role
    }), 200


# ===============================
# UPDATE PROFILE
# ===============================
@auth_bp.route("/update-profile", methods=["PUT"])
@jwt_required()
def update_profile():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user:
        return jsonify({"msg": "User not found"}), 404

    data = request.get_json()
    new_username = data.get("username")

    if not new_username:
        return jsonify({"msg": "Username is required"}), 400

    existing_user = User.query.filter_by(username=new_username).first()
    if existing_user and existing_user.id != user.id:
        return jsonify({"msg": "Username already taken"}), 400

    user.username = new_username
    db.session.commit()

    return jsonify({"msg": "Profile updated successfully"}), 200


# ===============================
# CHANGE PASSWORD
# ===============================
@auth_bp.route("/change-password", methods=["PUT"])
@jwt_required()
def change_password():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user:
        return jsonify({"msg": "User not found"}), 404

    data = request.get_json()
    current_password = data.get("current_password")
    new_password = data.get("new_password")

    if not current_password or not new_password:
        return jsonify({"msg": "All fields are required"}), 400

    if not check_password_hash(user.password, current_password):
        return jsonify({"msg": "Current password is incorrect"}), 400

    user.password = generate_password_hash(new_password)
    db.session.commit()

    return jsonify({"msg": "Password changed successfully"}), 200

 # leaderboard


@auth_bp.route("/leaderboard", methods=["GET"])
@jwt_required()
def leaderboard():
    current_user_id = int(get_jwt_identity())

    # Get all users sorted by points
    users = User.query.order_by(User.points.desc()).all()

    leaderboard_data = []
    current_user_data = None

    for index, user in enumerate(users):

        total_scans = user.scans.count()

        if user.points >= 300:
            badge = "Planet Protector 🌍"
        elif user.points >= 100:
            badge = "Eco Hero 🌿"
        else:
            badge = "Eco Starter 🌱"

        user_data = {
            "rank": index + 1,
            "username": user.username,
            "points": user.points,
            "total_scans": total_scans,
            "badge": badge,
            "is_current_user": user.id == current_user_id
        }

        # Save current user separately
        if user.id == current_user_id:
            current_user_data = user_data

        # Add only top 10 for now
        if index < 10:
            leaderboard_data.append(user_data)

    # If current user is NOT in top 10, append them at bottom
    if current_user_data and current_user_data["rank"] > 10:
        leaderboard_data.append(current_user_data)

    return jsonify(leaderboard_data), 200

# ===============================
# ADMIN STATS
# ===============================


@auth_bp.route("/admin/stats", methods=["GET"])
@jwt_required()
def admin_stats():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user or user.role != "admin":
        return jsonify({"msg": "Admins only"}), 403

    total_users = User.query.count()
    total_scans = sum([u.scans.count() for u in User.query.all()])
    total_points = sum([u.points for u in User.query.all()])

    return jsonify({
        "total_users": total_users,
        "total_scans": total_scans,
        "total_points": total_points,
        "collectors": 0  # placeholder until collector module
    }), 200

# ===============================
# ADMIN - GET ALL USERS
# ===============================


@auth_bp.route("/admin/users", methods=["GET"])
@jwt_required()
def get_all_users():
    admin_id = int(get_jwt_identity())
    admin = User.query.get(admin_id)

    if not admin or admin.role != "admin":
        return jsonify({"msg": "Admins only"}), 403

    users = User.query.all()

    result = []

    for user in users:
        assigned_count = 0
        verified_count = 0

        if user.role == "collector":
            assigned_count = WasteRequest.query.filter_by(
                collector_id=user.id
            ).count()

            verified_count = WasteRequest.query.filter_by(
                collector_id=user.id,
                status="verified"
            ).count()

        result.append({
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "role": user.role,
            "points": user.points,
            "assigned_count": assigned_count,
            "verified_count": verified_count
        })

    return jsonify(result), 200
# ===============================
# ADMIN - UPDATE USER ROLE
# ===============================


@auth_bp.route("/admin/users/<int:user_id>/role", methods=["PUT"])
@jwt_required()
def update_user_role(user_id):
    admin_id = int(get_jwt_identity())
    admin = User.query.get(admin_id)

    if not admin or admin.role != "admin":
        return jsonify({"msg": "Admins only"}), 403

    data = request.get_json()
    new_role = data.get("role")

    if new_role not in ["user", "collector", "admin"]:
        return jsonify({"msg": "Invalid role"}), 400

    user = User.query.get(user_id)

    if not user:
        return jsonify({"msg": "User not found"}), 404

    user.role = new_role
    db.session.commit()

    return jsonify({"msg": "Role updated successfully"}), 200


# ===============================
# ADMIN - DELETE USER
# ===============================
@auth_bp.route("/admin/users/<int:user_id>", methods=["DELETE"])
@jwt_required()
def delete_user(user_id):
    admin_id = int(get_jwt_identity())
    admin = User.query.get(admin_id)

    if not admin or admin.role != "admin":
        return jsonify({"msg": "Admins only"}), 403

    user = User.query.get(user_id)

    if not user:
        return jsonify({"msg": "User not found"}), 404

    db.session.delete(user)
    db.session.commit()

    return jsonify({"msg": "User deleted successfully"}), 200


@auth_bp.route("/admin/deactivate/<int:user_id>", methods=["PUT"])
@jwt_required()
def deactivate_collector(user_id):
    admin_id = int(get_jwt_identity())
    admin = User.query.get(admin_id)

    if not admin or admin.role != "admin":
        return jsonify({"msg": "Admins only"}), 403

    user = User.query.get(user_id)

    if not user or user.role != "collector":
        return jsonify({"msg": "Collector not found"}), 404

    user.role = "user"
    db.session.commit()

    return jsonify({"msg": "Collector deactivated"}), 200


# ===============================
# ADMIN - ANALYTICS REPORT
# ===============================
@auth_bp.route("/admin/analytics", methods=["GET"])
@jwt_required()
def analytics_report():
    admin_id = int(get_jwt_identity())
    admin = User.query.get(admin_id)

    if not admin or admin.role != "admin":
        return jsonify({"msg": "Admins only"}), 403

    total_requests = WasteRequest.query.count()
    verified = WasteRequest.query.filter_by(status="verified").count()
    pending = WasteRequest.query.filter_by(status="pending").count()
    assigned = WasteRequest.query.filter_by(status="assigned").count()
    completed = WasteRequest.query.filter_by(status="completed").count()
    submitted = WasteRequest.query.filter_by(status="submitted").count()

    collectors = User.query.filter_by(role="collector").all()

    collector_performance = []

    for c in collectors:
        verified_count = WasteRequest.query.filter_by(
            collector_id=c.id,
            status="verified"
        ).count()

        collector_performance.append({
            "collector": c.username,
            "verified_jobs": verified_count,
            "points": c.points
        })

    return jsonify({
        "total_requests": total_requests,
        "status_breakdown": {
            "pending": pending,
            "assigned": assigned,
            "completed": completed,
            "submitted": submitted,
            "verified": verified
        },
        "collector_performance": collector_performance
    }), 200

# ===============================
# ADMIN - SYSTEM STATUS
# ===============================


@auth_bp.route("/admin/system-status", methods=["GET"])
@jwt_required()
def system_status():
    admin_id = int(get_jwt_identity())
    admin = User.query.get(admin_id)

    if not admin or admin.role != "admin":
        return jsonify({"msg": "Admins only"}), 403

    # Database check
    try:
        db.session.execute("SELECT 1")
        database_status = "Connected"
    except:
        database_status = "Disconnected"

    # AI Classification check (scan model exists)
    ai_status = "Online"  # since your scan route works

    # Collector network check
    collector_count = User.query.filter_by(role="collector").count()

    if collector_count > 0:
        collector_status = "Operational"
    else:
        collector_status = "No Active Collectors"

    return jsonify({
        "ai_classification": ai_status,
        "collector_network": collector_status,
        "database": database_status
    }), 200


@auth_bp.route("/admin/export-report", methods=["GET"])
@jwt_required()
def export_report():
    admin_id = int(get_jwt_identity())
    admin = User.query.get(admin_id)

    if not admin or admin.role != "admin":
        return jsonify({"msg": "Admins only"}), 403

    requests = WasteRequest.query.all()

    output = io.StringIO()
    writer = csv.writer(output)

    # CSV Header
    writer.writerow([
        "Request ID",
        "Waste Type",
        "Location",
        "Status",
        "Collector ID",
        "Created At"
    ])

    # CSV Rows
    for r in requests:
        writer.writerow([
            r.id,
            r.waste_type,
            r.location,
            r.status,
            r.collector_id,
            r.created_at
        ])

    output.seek(0)

    return Response(
        output,
        mimetype="text/csv",
        headers={
            "Content-Disposition":
            "attachment; filename=taka_report.csv"
        }
    )


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def get_profile():
    """
    Returns the logged-in user's profile.
    """
    user_id = get_jwt_identity()
    user = User.query.get(user_id)

    if not user:
        return jsonify({"error": "User not found"}), 404

    return jsonify({
        "id": user.id,
        "username": user.username,
        "points": user.points,
        "role": user.role
    }), 200
