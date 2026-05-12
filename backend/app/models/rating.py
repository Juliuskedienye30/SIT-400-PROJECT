from app.extensions import db
from datetime import datetime


class Rating(db.Model):
    __tablename__ = "ratings"

    id          = db.Column(db.Integer, primary_key=True)
    traveler_id = db.Column(db.Integer, db.ForeignKey("users.id"),    nullable=False)
    listing_id  = db.Column(db.Integer, db.ForeignKey("listings.id"), nullable=False)
    score       = db.Column(db.Integer, nullable=False)
    comment     = db.Column(db.Text)
    created_at  = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id":            self.id,
            "traveler_id":   self.traveler_id,
            "traveler_name": self.traveler.name if self.traveler else None,
            "listing_id":    self.listing_id,
            "score":         self.score,
            "comment":       self.comment,
            "created_at":    self.created_at.isoformat(),
        }