from flask import Blueprint, jsonify, request
from datetime import datetime, timedelta
from app.extensions import db
from app.models import User, Listing, Booking, Verification, Notification
from app.utils.security import role_required

admin_bp = Blueprint("admin", __name__)


# ==================== VERIFICATION MANAGEMENT ====================

@admin_bp.get("/guides/pending", strict_slashes=False)
@role_required("admin")
def pending_guides():
    pending = Verification.query.filter_by(status="pending").all()
    return jsonify([v.to_dict() for v in pending]), 200


@admin_bp.patch("/guides/<int:guide_id>/approve", strict_slashes=False)
@role_required("admin")
def approve_guide(guide_id):
    v = Verification.query.filter_by(guide_id=guide_id).first_or_404()
    v.status            = "approved"
    v.reviewed_at       = datetime.utcnow()
    v.guide.is_verified = True
    
    # Create notification
    notification = Notification(
        admin_id=guide_id,
        title="Verification Approved",
        message=f"Your guide verification has been approved!",
        type="success",
        ref_id=guide_id,
        ref_type="verification"
    )
    db.session.add(notification)
    db.session.commit()
    
    return jsonify({"message": "Guide approved."}), 200


@admin_bp.patch("/guides/<int:guide_id>/reject", strict_slashes=False)
@role_required("admin")
def reject_guide(guide_id):
    v = Verification.query.filter_by(guide_id=guide_id).first_or_404()
    admin_note = request.get_json().get("admin_note", "") if request.get_json() else ""
    
    v.status      = "rejected"
    v.reviewed_at = datetime.utcnow()
    v.admin_note  = admin_note
    
    # Create notification
    notification = Notification(
        admin_id=guide_id,
        title="Verification Rejected",
        message=f"Your guide verification has been rejected. Reason: {admin_note}",
        type="error",
        ref_id=guide_id,
        ref_type="verification"
    )
    db.session.add(notification)
    db.session.commit()
    
    return jsonify({"message": "Guide rejected."}), 200


# ==================== USER MANAGEMENT ====================

@admin_bp.get("/users", strict_slashes=False)
@role_required("admin")
def all_users():
    users = User.query.all()
    return jsonify([u.to_dict() for u in users]), 200


@admin_bp.get("/users/guides", strict_slashes=False)
@role_required("admin")
def get_guides():
    guides = User.query.filter_by(role="guide").all()
    return jsonify([{
        **u.to_dict(),
        "verified": u.is_verified,
        "listings_count": len(u.listings) if u.listings else 0
    } for u in guides]), 200


@admin_bp.get("/users/<int:user_id>", strict_slashes=False)
@role_required("admin")
def get_user_details(user_id):
    user = User.query.get_or_404(user_id)
    user_dict = user.to_dict()
    
    if user.role == "guide":
        user_dict["listings"] = [l.to_dict() for l in user.listings]
        user_dict["verification"] = user.verification.to_dict() if user.verification else None
    elif user.role == "traveler":
        user_dict["bookings"] = [b.to_dict() for b in user.bookings]
        user_dict["ratings"] = [r.to_dict() for r in user.ratings]
    
    return jsonify(user_dict), 200


# ==================== STATISTICS & ANALYTICS ====================

@admin_bp.get("/stats", strict_slashes=False)
@role_required("admin")
def stats():
    # Basic stats
    total_users = User.query.count()
    total_guides = User.query.filter_by(role="guide").count()
    verified_guides = User.query.filter_by(role="guide", is_verified=True).count()
    total_travelers = User.query.filter_by(role="traveler").count()
    
    # Booking stats
    total_bookings = Booking.query.count()
    confirmed_bookings = Booking.query.filter_by(status="confirmed").count()
    pending_bookings = Booking.query.filter_by(status="pending").count()
    cancelled_bookings = Booking.query.filter_by(status="cancelled").count()
    
    # Revenue stats
    total_revenue = db.session.query(db.func.sum(Booking.amount)).filter(
        Booking.status == "confirmed"
    ).scalar() or 0
    
    # Listing stats
    total_listings = Listing.query.filter_by(is_active=True).count()
    
    # Verification stats
    pending_verifications = Verification.query.filter_by(status="pending").count()
    approved_verifications = Verification.query.filter_by(status="approved").count()
    rejected_verifications = Verification.query.filter_by(status="rejected").count()
    
    return jsonify({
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
            "cancelled": cancelled_bookings,
        },
        "revenue": float(total_revenue),
        "listings": total_listings,
        "verifications": {
            "pending": pending_verifications,
            "approved": approved_verifications,
            "rejected": rejected_verifications,
        }
    }), 200


@admin_bp.get("/stats/revenue", strict_slashes=False)
@role_required("admin")
def revenue_stats():
    """Detailed revenue analysis"""
    # Total revenue
    total_revenue = db.session.query(db.func.sum(Booking.amount)).filter(
        Booking.status == "confirmed"
    ).scalar() or 0
    
    # Revenue last 30 days
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    revenue_30d = db.session.query(db.func.sum(Booking.amount)).filter(
        Booking.status == "confirmed",
        Booking.created_at >= thirty_days_ago
    ).scalar() or 0
    
    # Revenue by booking status
    revenue_by_status = db.session.query(
        Booking.status,
        db.func.sum(Booking.amount)
    ).group_by(Booking.status).all()
    
    return jsonify({
        "total_revenue": float(total_revenue),
        "revenue_30_days": float(revenue_30d),
        "revenue_by_status": {status: float(amount) for status, amount in revenue_by_status},
        "avg_booking_value": float(total_revenue / max(Booking.query.count(), 1))
    }), 200


# ==================== NOTIFICATIONS ====================

@admin_bp.get("/notifications", strict_slashes=False)
@role_required("admin")
def get_notifications():
    """Get admin notifications"""
    notifications = Notification.query.order_by(Notification.created_at.desc()).all()
    return jsonify([n.to_dict() for n in notifications]), 200


@admin_bp.patch("/notifications/<int:notif_id>/read", strict_slashes=False)
@role_required("admin")
def mark_notification_read(notif_id):
    """Mark notification as read"""
    notif = Notification.query.get_or_404(notif_id)
    notif.is_read = True
    db.session.commit()
    return jsonify({"message": "Notification marked as read."}), 200


@admin_bp.post("/notifications/read-all", strict_slashes=False)
@role_required("admin")
def mark_all_notifications_read():
    """Mark all notifications as read"""
    Notification.query.update({"is_read": True})
    db.session.commit()
    return jsonify({"message": "All notifications marked as read."}), 200


@admin_bp.delete("/notifications/<int:notif_id>", strict_slashes=False)
@role_required("admin")
def delete_notification(notif_id):
    """Delete a notification"""
    notif = Notification.query.get_or_404(notif_id)
    db.session.delete(notif)
    db.session.commit()
    return jsonify({"message": "Notification deleted."}), 200


@admin_bp.get("/notifications/unread", strict_slashes=False)
@role_required("admin")
def get_unread_notifications_count():
    """Get count of unread notifications"""
    unread_count = Notification.query.filter_by(is_read=False).count()
    return jsonify({"unread_count": unread_count}), 200
