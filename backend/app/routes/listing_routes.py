from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..controllers.listing_controller import (
    get_all_listings, get_listing, create_listing, update_listing, delete_listing, get_my_listings
)
from ..models import User

listing_bp = Blueprint("listings", __name__)

@listing_bp.route("/", methods=["GET"], strict_slashes=False)
def get_all_listings_route():
    search = request.args.get("search")
    category = request.args.get("category")
    verified_only = request.args.get("verified") == "true"
    return get_all_listings(search, category, verified_only)

@listing_bp.route("/mine", methods=["GET"], strict_slashes=False)
@jwt_required()
def get_my_listings_route():
    user_id = get_jwt_identity()
    current_user = User.query.get(user_id)
    if not current_user:
        return jsonify({"message": "User not found."}), 404
    return get_my_listings(current_user)

@listing_bp.route("/<int:listing_id>", methods=["GET"], strict_slashes=False)
def get_listing_route(listing_id):
    return get_listing(listing_id)

@listing_bp.route("/", methods=["POST"], strict_slashes=False)
@jwt_required()
def create_listing_route():
    user_id = get_jwt_identity()
    current_user = User.query.get(user_id)
    if not current_user:
        return jsonify({"message": "User not found."}), 404
    data = request.get_json()
    if not data:
        return jsonify({"message": "No data provided."}), 400
    return create_listing(data, current_user)

@listing_bp.route("/<int:listing_id>", methods=["PUT"], strict_slashes=False)
@jwt_required()
def update_listing_route(listing_id):
    user_id = get_jwt_identity()
    current_user = User.query.get(user_id)
    if not current_user:
        return jsonify({"message": "User not found."}), 404
    data = request.get_json()
    if not data:
        return jsonify({"message": "No data provided."}), 400
    return update_listing(listing_id, data, current_user)

@listing_bp.route("/<int:listing_id>", methods=["DELETE"], strict_slashes=False)
@jwt_required()
def delete_listing_route(listing_id):
    current_user = User.query.get(get_jwt_identity())
    return delete_listing(listing_id, current_user)