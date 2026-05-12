from flask import jsonify
from app.extensions import db
from app.models import Listing
from app.utils.validators import validate_required


def get_all_listings(search=None, category=None, verified_only=False):
    query = Listing.query.filter_by(is_active=True)
    
    if search:
        q = f"%{search}%"
        query = query.filter(
            (Listing.title.ilike(q)) | 
            (Listing.destination.ilike(q)) |
            (Listing.description.ilike(q))
        )
    
    if category and category != "All":
        query = query.filter_by(category=category)
    
    listings = query.all()
    
    if verified_only:
        listings = [l for l in listings if l.guide_verified]
    
    return jsonify({"listings": [l.to_dict() for l in listings]}), 200


def get_listing(listing_id):
    listing = Listing.query.get_or_404(listing_id)
    return jsonify(listing.to_dict()), 200


def create_listing(data, current_user):
    if current_user.role != "guide":
        return jsonify({"message": "Only guides can create listings."}), 403

    missing = validate_required(data, ["title", "destination", "price"])
    if missing:
        return jsonify({"message": f"{missing} is required."}), 400

    listing = Listing(
        guide_id=current_user.id,
        title=data["title"],
        description=data.get("description", ""),
        destination=data["destination"],
        category=data.get("category", "Tour"),
        price=float(data["price"]),
        duration=data.get("duration", "1"),
        max_guests=int(data.get("max_guests", 10)),
        image_url=data.get("image_url"),
    )
    db.session.add(listing)
    db.session.commit()
    return jsonify(listing.to_dict()), 201


def update_listing(listing_id, data, current_user):
    listing = Listing.query.get_or_404(listing_id)
    if listing.guide_id != current_user.id and current_user.role != "admin":
        return jsonify({"message": "Access denied."}), 403

    for field in ["title", "description", "destination", "category", "duration", "is_active", "image_url"]:
        if field in data:
            setattr(listing, field, data[field])
    
    # Handle numeric fields with proper type conversion
    if "price" in data:
        listing.price = float(data["price"])
    if "max_guests" in data:
        listing.max_guests = int(data["max_guests"])

    db.session.commit()
    return jsonify({"message": "Listing updated.", "listing": listing.to_dict()}), 200


def delete_listing(listing_id, current_user):
    listing = Listing.query.get_or_404(listing_id)
    if listing.guide_id != current_user.id and current_user.role != "admin":
        return jsonify({"message": "Access denied."}), 403
    listing.is_active = False
    db.session.commit()
    return jsonify({"message": "Listing removed."}), 200


def get_my_listings(current_user):
    if current_user.role != "guide":
        return jsonify({"message": "Only guides have listings."}), 403
    listings = Listing.query.filter_by(guide_id=current_user.id, is_active=True).all()
    return jsonify({"listings": [l.to_dict() for l in listings]}), 200