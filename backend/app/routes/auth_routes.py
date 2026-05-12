from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from ..controllers.auth_controller import register, login, get_profile
from ..models import User

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/register", methods=["POST"], strict_slashes=False)
def register_route():
    data = request.get_json()
    return register(data)


@auth_bp.route("/login", methods=["POST"], strict_slashes=False)
def login_route():
    data = request.get_json()
    return login(data)


@auth_bp.route("/profile", methods=["GET"], strict_slashes=False)
@jwt_required()
def profile_route():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    return get_profile(user)