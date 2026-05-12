from functools import wraps
from flask import jsonify
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from app.models import User

def role_required(role):
    """Decorator to enforce role-based access control. Admin has super-access."""
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            user_id = get_jwt_identity()
            user = User.query.get(user_id)
            
            if not user:
                return jsonify({"message": "User not found."}), 404
            
            # Admins can access any role-restricted route
            if user.role == "admin" or user.role == role:
                return fn(*args, **kwargs)
                
            return jsonify({"message": f"Access denied. {role} role required."}), 403
        return wrapper
    return decorator