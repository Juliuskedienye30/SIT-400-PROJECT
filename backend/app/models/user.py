from app.extensions import db
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime


class User(db.Model):
    __tablename__ = "users"

    id          = db.Column(db.Integer, primary_key=True)
    name        = db.Column(db.String(120), nullable=False)
    email       = db.Column(db.String(120), unique=True, nullable=False)
    password    = db.Column(db.String(256), nullable=False)
    role        = db.Column(db.String(20), nullable=False, default="traveler")
    is_verified = db.Column(db.Boolean, default=False)
    created_at  = db.Column(db.DateTime, default=datetime.utcnow)

    listings     = db.relationship("Listing",      backref="guide",    lazy=True)
    bookings     = db.relationship("Booking",      backref="traveler", lazy=True)
    verification = db.relationship("Verification", backref="guide",    uselist=False, lazy=True)
    ratings      = db.relationship("Rating",       backref="traveler", lazy=True)

    def set_password(self, raw):
        self.password = generate_password_hash(raw)

    def check_password(self, raw):
        return check_password_hash(self.password, raw)

    def to_dict(self):
        return {
            "id":          self.id,
            "name":        self.name,
            "email":       self.email,
            "role":        self.role,
            "is_verified": self.is_verified,
            "created_at":  self.created_at.isoformat(),
        }