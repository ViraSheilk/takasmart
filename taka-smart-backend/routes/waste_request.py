from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import User
from models.waste_request import WasteRequest
from extensions import db

waste_bp = Blueprint("waste_bp", __name__, url_prefix="/api/waste")


# ===============================
# USER - CREATE REQUEST
# ===============================
@waste_bp.route("/", methods=["POST"])
@jwt_required()
def create_waste_request():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user:
        return jsonify({"msg": "User not found"}), 404

    data = request.get_json()
    waste_type = data.get("waste_type")
    location = data.get("location")

    if not waste_type or not location:
        return jsonify({"msg": "All fields required"}), 400

    new_request = WasteRequest(
        waste_type=waste_type,
        location=location,
        user_id=user.id
    )

    db.session.add(new_request)
    db.session.commit()

    return jsonify({"msg": "Waste request created"}), 201


# ===============================
# USER - VIEW MY REQUESTS  ✅ ADDED
# ===============================
@waste_bp.route("/my-requests", methods=["GET"])
@jwt_required()
def my_requests():
    user_id = int(get_jwt_identity())

    user = User.query.get(user_id)
    if not user:
        return jsonify({"msg": "User not found"}), 404

    requests = WasteRequest.query.filter_by(user_id=user_id).all()

    return jsonify([r.to_dict() for r in requests]), 200


# ===============================
# ADMIN - VIEW ALL REQUESTS
# ===============================
@waste_bp.route("/all", methods=["GET"])
@jwt_required()
def view_all_requests():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user or user.role != "admin":
        return jsonify({"msg": "Admins only"}), 403

    requests = WasteRequest.query.all()

    return jsonify([r.to_dict() for r in requests]), 200


# ===============================
# ADMIN - ASSIGN COLLECTOR
# ===============================
@waste_bp.route("/assign/<int:request_id>", methods=["PUT"])
@jwt_required()
def assign_collector(request_id):
    admin_id = int(get_jwt_identity())
    admin = User.query.get(admin_id)

    if not admin or admin.role != "admin":
        return jsonify({"msg": "Admins only"}), 403

    data = request.get_json()
    collector_id = data.get("collector_id")

    collector = User.query.get(collector_id)

    if not collector or collector.role != "collector":
        return jsonify({"msg": "Invalid collector"}), 400

    waste_request = WasteRequest.query.get(request_id)

    if not waste_request:
        return jsonify({"msg": "Request not found"}), 404

    waste_request.collector_id = collector_id
    waste_request.status = "assigned"

    db.session.commit()

    return jsonify({"msg": "Collector assigned"}), 200


# ===============================
# COLLECTOR - VIEW ASSIGNED
# ===============================
@waste_bp.route("/my-assignments", methods=["GET"])
@jwt_required()
def collector_assignments():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user or user.role != "collector":
        return jsonify({"msg": "Collectors only"}), 403

    assignments = WasteRequest.query.filter_by(
        collector_id=user.id
    ).all()

    return jsonify([a.to_dict() for a in assignments]), 200


# ===============================
# COLLECTOR - MARK COMPLETED
# ===============================
@waste_bp.route("/complete/<int:request_id>", methods=["PUT"])
@jwt_required()
def complete_request(request_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user or user.role != "collector":
        return jsonify({"msg": "Collectors only"}), 403

    waste_request = WasteRequest.query.get(request_id)

    if not waste_request or waste_request.collector_id != user.id:
        return jsonify({"msg": "Not authorized"}), 403

    waste_request.status = "completed"

    db.session.commit()

    return jsonify({"msg": "Request completed"}), 200


@waste_bp.route("/submit/<int:request_id>", methods=["PUT"])
@jwt_required()
def submit_evidence(request_id):
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user or user.role != "collector":
        return jsonify({"msg": "Collectors only"}), 403

    waste_request = WasteRequest.query.get(request_id)

    if not waste_request or waste_request.collector_id != user.id:
        return jsonify({"msg": "Not authorized"}), 403

    file = request.files.get("evidence")

    if not file:
        return jsonify({"msg": "Evidence image required"}), 400

    from werkzeug.utils import secure_filename
    import os

    UPLOAD_FOLDER = "uploads"
    os.makedirs(UPLOAD_FOLDER, exist_ok=True)

    filename = secure_filename(file.filename)
    filepath = os.path.join(UPLOAD_FOLDER, filename)
    file.save(filepath)

    waste_request.evidence_image = filename
    waste_request.status = "submitted"

    db.session.commit()

    return jsonify({"msg": "Evidence submitted for verification"}), 200


@waste_bp.route("/verify/<int:request_id>", methods=["PUT"])
@jwt_required()
def verify_request(request_id):
    admin_id = int(get_jwt_identity())
    admin = User.query.get(admin_id)

    if not admin or admin.role != "admin":
        return jsonify({"msg": "Admins only"}), 403

    waste_request = WasteRequest.query.get(request_id)

    if not waste_request or waste_request.status != "submitted":
        return jsonify({"msg": "Invalid request"}), 400

    waste_request.status = "verified"

    # Reward collector
    collector = User.query.get(waste_request.collector_id)
    collector.points += 50   # reward amount

    db.session.commit()

    return jsonify({"msg": "Request verified and collector rewarded"}), 200
