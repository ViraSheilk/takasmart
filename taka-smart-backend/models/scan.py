from extensions import db
from datetime import datetime


class Scan(db.Model):
    __tablename__ = "scans"

    id = db.Column(db.Integer, primary_key=True)
    waste_type = db.Column(db.String(100))
    confidence = db.Column(db.Float)
    points_awarded = db.Column(db.Integer)
    image_url = db.Column(db.String(255))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id"),
        nullable=False
    )

    def to_dict(self):
        return {
            "id": self.id,
            "waste_type": self.waste_type,
            "confidence": self.confidence,
            "points_awarded": self.points_awarded,
            "image_url": self.image_url,
            "created_at": self.created_at
        }
