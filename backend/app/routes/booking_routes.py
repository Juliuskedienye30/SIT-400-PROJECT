from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..controllers.booking_controller import (
    create_booking, get_my_bookings, get_booking, initiate_payment, rate_booking, cancel_booking
)
from ..models import User

booking_bp = Blueprint("bookings", __name__)

@booking_bp.post("/", strict_slashes=False)
@jwt_required()
def create_booking_route():
    user_id = get_jwt_identity()
    current_user = User.query.get(user_id)
    if not current_user:
        return jsonify({"message": "User not found."}), 404
    data = request.get_json()
    if not data:
        return jsonify({"message": "No data provided."}), 400
    listing_id = data.get("listing_id")
    if not listing_id:
        return jsonify({"message": "listing_id is required."}), 400
    return create_booking(listing_id, data, current_user)


@booking_bp.get("/my", strict_slashes=False)
@jwt_required()
def get_my_bookings_route():
    user_id = get_jwt_identity()
    current_user = User.query.get(user_id)
    if not current_user:
        return jsonify({"message": "User not found."}), 404
    return get_my_bookings(current_user)


@booking_bp.get("/<int:booking_id>", strict_slashes=False)
@jwt_required()
def get_booking_route(booking_id):
    user_id = get_jwt_identity()
    current_user = User.query.get(user_id)
    if not current_user:
        return jsonify({"message": "User not found."}), 404
    return get_booking(booking_id, current_user)


@booking_bp.post("/<int:booking_id>/pay", strict_slashes=False)
@jwt_required()
def initiate_payment_route(booking_id):
    user_id = get_jwt_identity()
    current_user = User.query.get(user_id)
    if not current_user:
        return jsonify({"message": "User not found."}), 404
    data = request.get_json()
    if not data:
        return jsonify({"message": "No data provided."}), 400
    return initiate_payment(booking_id, data, current_user)


@booking_bp.post("/<int:booking_id>/rate", strict_slashes=False)
@jwt_required()
def rate_booking_route(booking_id):
    user_id = get_jwt_identity()
    current_user = User.query.get(user_id)
    if not current_user:
        return jsonify({"message": "User not found."}), 404
    data = request.get_json()
    if not data:
        return jsonify({"message": "No data provided."}), 400
    return rate_booking(booking_id, data, current_user)


@booking_bp.delete("/<int:booking_id>", strict_slashes=False)
@jwt_required()
def cancel_booking_route(booking_id):
    user_id = get_jwt_identity()
    current_user = User.query.get(user_id)
    if not current_user:
        return jsonify({"message": "User not found."}), 404
    return cancel_booking(booking_id, current_user)