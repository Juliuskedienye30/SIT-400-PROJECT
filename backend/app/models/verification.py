from app.extensions import db
from datetime import datetime


class Verification(db.Model):
    __tablename__ = "verifications"

    id           = db.Column(db.Integer, primary_key=True)
    guide_id     = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, unique=True)
    doc_type     = db.Column(db.String(80))
    doc_path     = db.Column(db.String(255))
    status       = db.Column(db.String(20), default="pending")
    admin_note   = db.Column(db.Text)
    submitted_at = db.Column(db.DateTime, default=datetime.utcnow)
    reviewed_at  = db.Column(db.DateTime)

    def to_dict(self):
        return {
            "id":           self.id,
            "guide_id":     self.guide_id,
            "guide_name":   self.guide.name  if self.guide else None,
            "email":        self.guide.email if self.guide else None,
            "doc_type":     self.doc_type,
            "doc_path":     self.doc_path,
            "status":       self.status,
            "admin_note":   self.admin_note,
            "submitted_at": self.submitted_at.isoformat() if self.submitted_at else None,
            "reviewed_at":  self.reviewed_at.isoformat()  if self.reviewed_at  else None,
        }