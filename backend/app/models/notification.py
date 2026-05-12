from app.extensions import db
from datetime import datetime


class Notification(db.Model):
    __tablename__ = "notifications"

    id          = db.Column(db.Integer, primary_key=True)
    admin_id    = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    title       = db.Column(db.String(200), nullable=False)
    message     = db.Column(db.Text, nullable=False)
    type        = db.Column(db.String(50), default="info")  # info, warning, success, error
    ref_id      = db.Column(db.Integer)  # Reference to guide_id, booking_id, etc.
    ref_type    = db.Column(db.String(50))  # "verification", "booking", "payment", etc.
    is_read     = db.Column(db.Boolean, default=False)
    created_at  = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id":       self.id,
            "title":    self.title,
            "message":  self.message,
            "type":     self.type,
            "ref_id":   self.ref_id,
            "ref_type": self.ref_type,
            "is_read":  self.is_read,
            "created_at": self.created_at.isoformat(),
        }
