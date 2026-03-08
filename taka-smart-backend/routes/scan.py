from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import User, Scan
from services.ai_classifier import classify_image
import os
import uuid
from datetime import datetime
from werkzeug.utils import secure_filename

scan_bp = Blueprint("scan", __name__, url_prefix="/api/scan")

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


# ==============================
# DISPOSAL GUIDE
# ==============================

DISPOSAL_GUIDE = {
    "Plastics": "Dispose in the blue recycling bin.",
    "Paper_and_Cardboard": "Place in dry recyclable bin.",
    "Organic_Waste": "Dispose in compost/green bin.",
    "E-waste": "Take to certified e-waste collection center.",
    "Aluminium": "Place in metal recycling bin.",
    "Glass": "Place in glass recycling bin.",
    "Carton": "Place in paper recycling bin.",
    "Textiles": "Donate or recycle at textile centers.",
    "Wood": "Dispose at green waste collection points."
}


# ==============================
# POINTS SYSTEM
# ==============================

POINTS_MAP = {
    "Plastics": 10,
    "Paper_and_Cardboard": 10,
    "Organic_Waste": 8,
    "E-waste": 15,
    "Aluminium": 12,
    "Glass": 10,
    "Carton": 8,
    "Textiles": 5,
    "Wood": 5
}


# ==============================
# ANALYZE IMAGE (AI)
# ==============================

@scan_bp.route("/analyze", methods=["POST"])
@jwt_required()
def analyze_scan():

    current_user_id = int(get_jwt_identity())
    user = User.query.get(current_user_id)

    if not user:
        return jsonify({"error": "User not found"}), 404

    if "image" not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    image = request.files["image"]

    # Create unique filename
    unique_name = f"{uuid.uuid4()}_{secure_filename(image.filename)}"
    filepath = os.path.join(UPLOAD_FOLDER, unique_name)

    # Save image
    image.save(filepath)

    # Run AI classification
    waste_type, confidence = classify_image(filepath)

    # Points calculation
    points = POINTS_MAP.get(waste_type, 5)

    if user.points is None:
        user.points = 0

    user.points += points

    # Save scan record
    new_scan = Scan(
        waste_type=waste_type,
        confidence=confidence,
        points_awarded=points,
        image_url=unique_name,
        user_id=user.id
    )

    db.session.add(new_scan)
    db.session.commit()

    # Get disposal instruction
    disposal_instruction = DISPOSAL_GUIDE.get(
        waste_type,
        "Dispose responsibly."
    )

    return jsonify({
        "waste_type": waste_type,
        "confidence": confidence,
        "points_awarded": points,
        "total_points": user.points,
        "disposal_instruction": disposal_instruction
    }), 200


# ==============================
# GET USER SCAN HISTORY
# ==============================

@scan_bp.route("/history", methods=["GET"])
@jwt_required()
def get_user_scans():

    user_id = int(get_jwt_identity())

    scans = Scan.query.filter_by(user_id=user_id)\
        .order_by(Scan.created_at.desc()).all()

    return jsonify([scan.to_dict() for scan in scans]), 200
