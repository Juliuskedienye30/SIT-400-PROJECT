from flask import Blueprint, request, jsonify
from app.extensions import db
from app.models import Booking
from app.services.mpesa_service import handle_callback

payment_bp = Blueprint("payments", __name__)


@payment_bp.post("/callback", strict_slashes=False)
def mpesa_callback():
    data   = request.get_json(silent=True) or {}
    result = handle_callback(data)

    if result.get("success"):
        booking = Booking.query.filter_by(checkout_id=result["checkout_id"]).first()
        if booking:
            booking.status    = "confirmed"
            booking.mpesa_ref = result.get("mpesa_ref")
            db.session.commit()

    return jsonify({"ResultCode": 0, "ResultDesc": "Accepted"}), 200