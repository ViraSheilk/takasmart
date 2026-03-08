from flask import Flask, jsonify
from config import Config
from extensions import db, jwt, cors
from routes import auth_bp
from routes.scan import scan_bp
from models.waste_request import WasteRequest
from flask import send_from_directory
from routes.waste_request import waste_bp


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    db.init_app(app)
    jwt.init_app(app)

    cors.init_app(
        app,
        resources={r"/api/*": {"origins": "*"}},
        supports_credentials=True
    )

    # ----------------------------
    # Register Blueprints
    # ----------------------------

    # Auth already does NOT define url_prefix inside blueprint
    app.register_blueprint(auth_bp, url_prefix="/api/auth")

    # Scan blueprint already defines:
    # url_prefix="/api/scan"
    app.register_blueprint(scan_bp)

    # Waste request blueprint already defines:
    # url_prefix="/api/waste"
    app.register_blueprint(waste_bp)

    # ----------------------------
    # Root Route
    # ----------------------------
    @app.route("/")
    def home():
        return jsonify({
            "status": "success",
            "message": "Taka Smart backend running 🚀"
        })

    @app.route("/uploads/<path:filename>")
    def uploaded_file(filename):
        return send_from_directory("uploads", filename)

    return app


app = create_app()

if __name__ == "__main__":
    with app.app_context():
        db.create_all()

    app.run(host="0.0.0.0", port=5000, debug=True)
