import os


class Config:
    SECRET_KEY = os.getenv(
        "SECRET_KEY",
        "super-long-ultra-secure-flask-secret-key-for-taka-smart-2026"
    )

    JWT_SECRET_KEY = os.getenv(
        "JWT_SECRET_KEY",
        "super-long-ultra-secure-jwt-secret-key-for-taka-smart-2026-project"
    )

    SQLALCHEMY_DATABASE_URI = "sqlite:///taka.db"
    SQLALCHEMY_TRACK_MODIFICATIONS = False
