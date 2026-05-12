from flask import jsonify
from datetime import datetime
from app.extensions import db
from app.models import Verification
from app.utils.validators import validate_required


def submit_verification(data, current_user):
    if current_user.role != "guide":
        return jsonify({"message": "Only guides can submit verification."}), 403

    if current_user.verification:
        return jsonify({"message": "Verification already submitted."}), 409

    missing = validate_required(data, ["doc_type", "doc_path"])
    if missing:
        return jsonify({"message": f"{missing} is required."}), 400

    v = Verification(
        guide_id=current_user.id,
        doc_type=data["doc_type"],
        doc_path=data["doc_path"],
        status="pending",
    )
    db.session.add(v)
    db.session.commit()
    return jsonify({"message": "Verification submitted.", "verification": v.to_dict()}), 201


def get_my_verification(current_user):
    if not current_user.verification:
        return jsonify({"status": "not_submitted"}), 200
    return jsonify(current_user.verification.to_dict()), 200


def get_pending_verifications():
    pending = Verification.query.filter_by(status="pending").all()
    return jsonify([v.to_dict() for v in pending]), 200


def review_verification(verification_id, action, note):
    v = Verification.query.get_or_404(verification_id)
    if action not in ("approve", "reject"):
        return jsonify({"message": "Action must be approve or reject."}), 400

    v.status      = "approved" if action == "approve" else "rejected"
    v.admin_note  = note
    v.reviewed_at = datetime.utcnow()

    if action == "approve":
        v.guide.is_verified = True

    db.session.commit()
    return jsonify({"message": f"Guide {v.status}.", "verification": v.to_dict()}), 200