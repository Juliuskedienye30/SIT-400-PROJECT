from app.extensions import db
from datetime import datetime


class Booking(db.Model):
    __tablename__ = "bookings"

    id          = db.Column(db.Integer, primary_key=True)
    traveler_id = db.Column(db.Integer, db.ForeignKey("users.id"),    nullable=False)
    listing_id  = db.Column(db.Integer, db.ForeignKey("listings.id"), nullable=False)
    date        = db.Column(db.Date,    nullable=False)
    guests      = db.Column(db.Integer, default=1)
    amount      = db.Column(db.Float,   nullable=False)
    phone       = db.Column(db.String(20))
    status      = db.Column(db.String(20), default="pending")
    mpesa_ref   = db.Column(db.String(100))
    checkout_id = db.Column(db.String(100))
    created_at  = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id":            self.id,
            "traveler_id":   self.traveler_id,
            "listing_id":    self.listing_id,
            "listing":       self.listing.to_dict() if self.listing else None,
            "tour_title":    self.listing.title if self.listing else None,
            "destination":   self.listing.destination if self.listing else None,
            "category":      self.listing.category if self.listing else None,
            "start_date":    self.date.isoformat() if self.date else None,
            "date":          self.date.isoformat() if self.date else None,
            "num_people":    self.guests,
            "guests":        self.guests,
            "total_amount":  self.amount,
            "amount":        self.amount,
            "phone":         self.phone,
            "status":        self.status,
            "mpesa_ref":     self.mpesa_ref,
            "created_at":    self.created_at.isoformat(),
        }