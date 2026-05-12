from flask import jsonify
from datetime import datetime
from app.extensions import db
from app.models import Booking, Listing, Rating
from app.services.mpesa_service import stk_push
from app.utils.validators import validate_phone, validate_required


def create_booking(listing_id, data, current_user):
    if current_user.role not in ("traveler", "admin"):
        return jsonify({"message": "Only travellers can make bookings."}), 403

    # Support both field name formats
    start_date = data.get("start_date") or data.get("date")
    num_people = data.get("num_people") or data.get("guests")
    total_amount = data.get("total_amount") or data.get("amount")
    phone = data.get("phone")
    notes = data.get("notes", "")

    missing = validate_required({"start_date": start_date, "num_people": num_people}, ["start_date", "num_people"])
    if missing:
        return jsonify({"message": f"{missing} is required."}), 400

    listing = Listing.query.get(listing_id)
    if not listing or not listing.is_active:
        return jsonify({"message": "Listing not found or inactive."}), 404

    try:
        tour_date = datetime.strptime(start_date, "%Y-%m-%d").date()
    except (ValueError, TypeError):
        return jsonify({"message": "Invalid date format. Use YYYY-MM-DD."}), 400

    try:
        guests_count = int(num_people)
    except (ValueError, TypeError):
        return jsonify({"message": "Number of guests must be a valid integer."}), 400

    # Calculate total_amount if not provided
    if not total_amount:
        total_amount = float(listing.price) * guests_count

    booking = Booking(
        traveler_id=current_user.id,
        listing_id=listing_id,
        date=tour_date,
        guests=guests_count,
        amount=float(total_amount),
        phone=phone,
        status="pending",
    )
    db.session.add(booking)
    db.session.commit()

    # If phone is provided, initiate M-Pesa STK push
    if phone and validate_phone(phone):
        mpesa_resp = stk_push(
            phone=phone,
            amount=int(total_amount),
            ref=f"BOOKING-{booking.id}",
        )
        booking.checkout_id = mpesa_resp.get("CheckoutRequestID")
        db.session.commit()

    return jsonify(booking.to_dict()), 201


def get_my_bookings(current_user):
    if current_user.role == "guide":
        listing_ids = [l.id for l in current_user.listings]
        bookings = Booking.query.filter(Booking.listing_id.in_(listing_ids)).all()
    else:
        bookings = Booking.query.filter_by(traveler_id=current_user.id).all()
    return jsonify({"bookings": [b.to_dict() for b in bookings]}), 200


def get_booking(booking_id, current_user):
    booking = Booking.query.get_or_404(booking_id)
    if booking.traveler_id != current_user.id and booking.listing.guide_id != current_user.id and current_user.role != "admin":
        return jsonify({"message": "Access denied."}), 403
    return jsonify(booking.to_dict()), 200


def initiate_payment(booking_id, data, current_user):
    booking = Booking.query.get_or_404(booking_id)
    if booking.traveler_id != current_user.id and current_user.role != "admin":
        return jsonify({"message": "Access denied."}), 403
    
    phone = data.get("phone")
    if not phone or not validate_phone(phone):
        return jsonify({"message": "Invalid Kenyan phone number."}), 400
    
    mpesa_resp = stk_push(
        phone=phone,
        amount=int(booking.amount),
        ref=f"BOOKING-{booking.id}",
    )
    
    booking.checkout_id = mpesa_resp.get("CheckoutRequestID")
    booking.phone = phone
    db.session.commit()
    
    return jsonify(booking.to_dict()), 200


def rate_booking(booking_id, data, current_user):
    booking = Booking.query.get_or_404(booking_id)
    if booking.traveler_id != current_user.id:
        return jsonify({"message": "Only the traveler can rate this booking."}), 403
    
    rating = data.get("rating", 5)
    review = data.get("review", "")
    
    if not (1 <= rating <= 5):
        return jsonify({"message": "Rating must be between 1 and 5."}), 400
    
    # Check if already rated
    existing_rating = Rating.query.filter_by(
        traveler_id=current_user.id,
        listing_id=booking.listing_id
    ).first()
    
    if existing_rating:
        existing_rating.score = rating
        existing_rating.comment = review
    else:
        new_rating = Rating(
            traveler_id=current_user.id,
            listing_id=booking.listing_id,
            score=rating,
            comment=review
        )
        db.session.add(new_rating)
    
    db.session.commit()
    return jsonify({"message": "Rating submitted.", "rating": {"score": rating, "comment": review}}), 201


def cancel_booking(booking_id, current_user):
    booking = Booking.query.get_or_404(booking_id)
    if booking.traveler_id != current_user.id:
        return jsonify({"message": "Access denied."}), 403
    if booking.status == "confirmed":
        return jsonify({"message": "Confirmed bookings cannot be cancelled."}), 400
    booking.status = "cancelled"
    db.session.commit()
    return jsonify(booking.to_dict()), 200