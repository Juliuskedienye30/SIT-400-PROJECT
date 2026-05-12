import os
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..controllers.verification_controller import (
    submit_verification, get_my_verification, get_pending_verifications, review_verification
)
from ..models import User
from ..utils.security import role_required

verification_bp = Blueprint("verification", __name__)

@verification_bp.post("/upload", strict_slashes=False)
@jwt_required()
def upload_route():
    current_user = User.query.get(get_jwt_identity())
    # Handle multipart form data with file upload
    data = request.form.to_dict()
    file = request.files.get('document') or request.files.get('file')

    if file:
        # Create uploads folder if it doesn't exist (use absolute path)
        uploads_dir = os.path.join(current_app.root_path, '..', 'uploads')
        uploads_dir = os.path.abspath(uploads_dir)
        os.makedirs(uploads_dir, exist_ok=True)
        # Save document to uploads folder so it is rendered in the admin view
        filename = f"verify_{current_user.id}_{file.filename}"
        file.save(os.path.join(uploads_dir, filename))
        data['doc_path'] = f"/uploads/{filename}"
        data['doc_type'] = file.content_type or 'image/jpeg'
    return submit_verification(data, current_user)

@verification_bp.get("/status", strict_slashes=False)
@jwt_required()
def status_route():
    current_user = User.query.get(get_jwt_identity())
    return get_my_verification(current_user)

@verification_bp.get("/pending", strict_slashes=False)
@role_required("admin")
def pending_route():
    return get_pending_verifications()

@verification_bp.post("/<int:v_id>/review", strict_slashes=False)
@role_required("admin")
def review_route(v_id):
    data = request.get_json()
    return review_verification(v_id, data.get("action"), data.get("notes", ""))
