from extensions import db
from datetime import datetime


class WasteRequest(db.Model):
    __tablename__ = "waste_requests"

    id = db.Column(db.Integer, primary_key=True)

    waste_type = db.Column(db.String(100), nullable=False)
    location = db.Column(db.String(255), nullable=False)

    status = db.Column(db.String(50), default="pending")
    # pending → assigned → completed

    evidence_image = db.Column(db.String(255), nullable=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Who created request
    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id"),
        nullable=False
    )

    # Assigned collector
    collector_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id"),
        nullable=True
    )

    def to_dict(self):
        return {
            "id": self.id,
            "waste_type": self.waste_type,
            "location": self.location,
            "status": self.status,
            "created_at": self.created_at,
            "user_id": self.user_id,
            "collector_id": self.collector_id,
            "evidence_image": f"/uploads/{self.evidence_image}" if self.evidence_image else None
        }
