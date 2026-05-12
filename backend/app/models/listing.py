from app.extensions import db
from datetime import datetime


class Listing(db.Model):
    __tablename__ = "listings"

    id          = db.Column(db.Integer, primary_key=True)
    guide_id    = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    title       = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    destination = db.Column(db.String(150), nullable=False)
    category    = db.Column(db.String(80), default="Tour")
    price       = db.Column(db.Float, nullable=False)
    duration    = db.Column(db.String(80))
    max_guests  = db.Column(db.Integer, default=10)
    image_url   = db.Column(db.String(255))
    is_active   = db.Column(db.Boolean, default=True)
    created_at  = db.Column(db.DateTime, default=datetime.utcnow)

    bookings = db.relationship("Booking", backref="listing", lazy=True)
    ratings  = db.relationship("Rating",  backref="listing", lazy=True)

    @property
    def guide_verified(self):
        return self.guide.is_verified if self.guide else False

    @property
    def avg_rating(self):
        if not self.ratings:
            return 0
        return round(sum(r.score for r in self.ratings) / len(self.ratings), 1)

    def to_dict(self):
        return {
            "id":             self.id,
            "guide_id":       self.guide_id,
            "guide_name":     self.guide.name if self.guide else None,
            "guide_verified": self.guide_verified,
            "title":          self.title,
            "description":    self.description,
            "destination":    self.destination,
            "category":       self.category,
            "price":          self.price,
            "duration":       self.duration,
            "max_guests":     self.max_guests,
            "image_url":      self.image_url,
            "avg_rating":     self.avg_rating,
            "review_count":   len(self.ratings),
            "is_active":      self.is_active,
            "created_at":     self.created_at.isoformat(),
        }