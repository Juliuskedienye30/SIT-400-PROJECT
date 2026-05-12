from flask import jsonify
from flask_jwt_extended import create_access_token
from app.extensions import db
from app.models import User
from app.utils.validators import validate_email, validate_password, validate_required, get_password_strength_feedback


def register(data):
    """
    Register a new user (traveler or guide)
    """
    # Default role to traveler if not provided by frontend
    role = data.get("role", "traveler").lower()
    email = data.get("email", "").lower().strip()
    name = data.get("name", "").strip()

    # Validate required fields
    missing = validate_required(data, ["name", "email", "password"])
    if missing:
        return jsonify({"message": f"{missing.capitalize()} is required."}), 400

    # Validate name
    if len(name) < 2:
        return jsonify({"message": "Name must be at least 2 characters."}), 400

    if len(name) > 100:
        return jsonify({"message": "Name cannot exceed 100 characters."}), 400

    # Validate email
    if not validate_email(email):
        return jsonify({"message": "Please enter a valid email address."}), 400

    # Check if email already exists
    if User.query.filter_by(email=email).first():
        return jsonify({"message": "This email is already registered. Please log in instead."}), 409

    # Validate password
    if not validate_password(data["password"]):
        return jsonify({"message": "Password must be at least 6 characters."}), 400

    # Validate role
    if role not in ("traveler", "guide", "admin"):
        return jsonify({"message": "Invalid role. Must be traveler, guide, or admin."}), 400

    try:
        # Create new user
        user = User(name=name, email=email, role=role)
        user.set_password(data["password"])
        
        db.session.add(user)
        db.session.commit()

        # Generate token
        token = create_access_token(identity=user.id)
        
        return jsonify({
            "user": user.to_dict(), 
            "token": token,
            "message": f"Welcome {user.name}! Your {role} account has been created."
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"message": "Registration failed. Please try again."}), 500


def login(data):
    """
    Login a user with email and password
    """
    # Validate required fields
    missing = validate_required(data, ["email", "password"])
    if missing:
        return jsonify({"message": f"{missing.capitalize()} is required."}), 400

    email = data.get("email", "").lower().strip()
    
    # Validate email format
    if not validate_email(email):
        return jsonify({"message": "Invalid email format."}), 400

    try:
        # Find user by email
        user = User.query.filter_by(email=email).first()

        if not user:
            return jsonify({"message": "No account found with this email. Please register first."}), 401

        # Check password
        if not user.check_password(data["password"]):
            return jsonify({"message": "Incorrect password. Please try again."}), 401

        # Generate token
        token = create_access_token(identity=user.id)
        
        return jsonify({
            "user": user.to_dict(), 
            "token": token,
            "message": f"Welcome back {user.name}!"
        }), 200
    except Exception as e:
        return jsonify({"message": "Login failed. Please try again."}), 500


def get_profile(current_user):
    """
    Get current user profile
    """
    try:
        return jsonify(current_user.to_dict()), 200
    except Exception as e:
        return jsonify({"message": "Error retrieving profile."}), 500