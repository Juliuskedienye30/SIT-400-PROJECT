from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models import User, Listing, Booking, Verification, Rating
from datetime import datetime, timedelta

dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.get("/", strict_slashes=False)
@jwt_required()
def get_dashboard():
    """Get role-specific dashboard data"""
    user_id = get_jwt_identity()
    user = User.query.get_or_404(user_id)

    if user.role == "traveler":
        return get_traveler_dashboard(user)
    elif user.role == "guide":
        return get_guide_dashboard(user)
    elif user.role == "admin":
        return get_admin_dashboard(user)
    else:
        return jsonify({"message": "Unknown role"}), 400


def get_traveler_dashboard(user):
    """Traveler dashboard: bookings, reviews, stats"""
    total_bookings = len(user.bookings)
    completed_bookings = len([b for b in user.bookings if b.status == "confirmed"])
    pending_bookings = len([b for b in user.bookings if b.status == "pending"])
    cancelled_bookings = len([b for b in user.bookings if b.status == "cancelled"])
    
    total_spent = sum(b.amount for b in user.bookings if b.status == "confirmed")
    reviews_given = len(user.ratings)
    
    # Recent bookings
    recent_bookings = sorted(user.bookings, key=lambda b: b.created_at, reverse=True)[:5]
    
    return jsonify({
        "role": "traveler",
        "user": user.to_dict(),
        "stats": {
            "total_bookings": total_bookings,
            "completed_bookings": completed_bookings,
            "pending_bookings": pending_bookings,
            "cancelled_bookings": cancelled_bookings,
            "total_spent": float(total_spent),
            "reviews_given": reviews_given,
        },
        "recent_bookings": [b.to_dict() for b in recent_bookings],
        "upcomingTrips": [
            b.to_dict() for b in user.bookings 
            if b.status == "confirmed" and b.date >= datetime.utcnow().date()
        ]
    }), 200


def get_guide_dashboard(user):
    """Guide dashboard: listings, verifications, earnings, bookings"""
    total_listings = len(user.listings)
    active_listings = len([l for l in user.listings if l.is_active])
    
    # Calculate total bookings for this guide's listings
    total_bookings_for_guide = sum(len(l.bookings) for l in user.listings)
    
    # Calculate earnings
    total_earnings = 0
    for listing in user.listings:
        for booking in listing.bookings:
            if booking.status == "confirmed":
                total_earnings += booking.amount * 0.8  # Assuming 20% platform fee
    
    verification_status = user.verification.status if user.verification else None
    
    # Recent bookings on guide's listings
    all_bookings = []
    for listing in user.listings:
        all_bookings.extend(listing.bookings)
    recent_bookings = sorted(all_bookings, key=lambda b: b.created_at, reverse=True)[:5]
    
    # Top rated listings
    top_listings = sorted(user.listings, key=lambda l: l.avg_rating, reverse=True)[:3]
    
    return jsonify({
        "role": "guide",
        "user": user.to_dict(),
        "verification_status": verification_status,
        "is_verified": user.is_verified,
        "stats": {
            "total_listings": total_listings,
            "active_listings": active_listings,
            "total_bookings": total_bookings_for_guide,
            "total_earnings": float(total_earnings),
        },
        "listings_summary": [
            {
                **l.to_dict(),
                "bookings_count": len(l.bookings),
                "reviews_count": len(l.ratings),
                "avg_rating": l.avg_rating,
            }
            for l in user.listings
        ],
        "recent_bookings": [b.to_dict() for b in recent_bookings],
        "top_listings": [l.to_dict() for l in top_listings],
    }), 200


def get_admin_dashboard(user):
    """Admin dashboard: platform stats, verifications, users, revenue"""
    # User stats
    total_users = User.query.count()
    total_guides = User.query.filter_by(role="guide").count()
    verified_guides = User.query.filter_by(role="guide", is_verified=True).count()
    total_travelers = User.query.filter_by(role="traveler").count()
    
    # Booking stats
    total_bookings = Booking.query.count()
    confirmed_bookings = Booking.query.filter_by(status="confirmed").count()
    pending_bookings = Booking.query.filter_by(status="pending").count()
    
    # Revenue stats
    total_revenue = db.session.query(db.func.sum(Booking.amount)).filter(
        Booking.status == "confirmed"
    ).scalar() or 0
    
    # Listing stats
    total_listings = Listing.query.filter_by(is_active=True).count()
    
    # Verification stats
    pending_verifications = Verification.query.filter_by(status="pending").all()
    approved_verifications = Verification.query.filter_by(status="approved").count()
    
    # Recent activities
    recent_verifications = sorted(
        Verification.query.all(),
        key=lambda v: v.submitted_at,
        reverse=True
    )[:5]
    
    recent_bookings = sorted(
        Booking.query.all(),
        key=lambda b: b.created_at,
        reverse=True
    )[:5]
    
    return jsonify({
        "role": "admin",
        "user": user.to_dict(),
        "stats": {
            "users": {
                "total": total_users,
                "guides": total_guides,
                "verified_guides": verified_guides,
                "travelers": total_travelers,
            },
            "bookings": {
                "total": total_bookings,
                "confirmed": confirmed_bookings,
                "pending": pending_bookings,
            },
            "listings": total_listings,
            "revenue": float(total_revenue),
            "pending_verifications": len(pending_verifications),
            "approved_verifications": approved_verifications,
        },
        "pending_verifications": [v.to_dict() for v in pending_verifications],
        "recent_activities": {
            "verifications": [v.to_dict() for v in recent_verifications],
            "bookings": [b.to_dict() for b in recent_bookings],
        }
    }), 200
