from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from app.config import Config
from app.extensions import db, jwt
import os


def create_app():
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_object(Config)

    # Ensure the instance folder exists
    try:
        os.makedirs(app.instance_path, exist_ok=True)
    except OSError:
        pass

    db.init_app(app)
    jwt.init_app(app)
    CORS(app, resources={r"/api/*": {"origins": "*"}}) # Allows all origins for development

    # Register blueprints
    from app.routes.auth_routes         import auth_bp
    from app.routes.listing_routes      import listing_bp
    from app.routes.booking_routes      import booking_bp
    from app.routes.verification_routes import verification_bp
    from app.routes.admin_routes        import admin_bp
    from app.routes.payment_routes      import payment_bp
    from app.routes.dashboard_routes    import dashboard_bp

    app.register_blueprint(auth_bp,         url_prefix="/api/auth",         strict_slashes=False)
    app.register_blueprint(listing_bp,      url_prefix="/api/listings",     strict_slashes=False)
    app.register_blueprint(booking_bp,      url_prefix="/api/bookings",     strict_slashes=False)
    app.register_blueprint(verification_bp, url_prefix="/api/verification", strict_slashes=False)
    app.register_blueprint(admin_bp,        url_prefix="/api/admin",        strict_slashes=False)
    app.register_blueprint(payment_bp,      url_prefix="/api/payments",     strict_slashes=False)
    app.register_blueprint(dashboard_bp,    url_prefix="/api/dashboard",    strict_slashes=False)

    # Root route
    @app.route("/")
    def index():
        return jsonify({
            "message": "TravelHub API is running",
            "version": "1.0",
            "endpoints": {
                "auth":         "/api/auth",
                "listings":     "/api/listings",
                "bookings":     "/api/bookings",
                "verification": "/api/verification",
                "admin":        "/api/admin",
                "payments":     "/api/payments",
            }
        }), 200

    # Serve uploaded files
    @app.route("/uploads/<path:filename>")
    def serve_upload(filename):
        uploads_dir = os.path.abspath(os.path.join(app.root_path, '..', 'uploads'))
        return send_from_directory(uploads_dir, filename)

    # Create tables
    with app.app_context():
        from app.models import User, Listing, Booking, Verification, Rating, Notification
        db.create_all()

    return app
