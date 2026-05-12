import re
from typing import Optional


def validate_email(email: str) -> bool:
    """Validate email format"""
    pattern = r"^[\w\.-]+@[\w\.-]+\.\w{2,}$"
    return bool(re.match(pattern, email))


def validate_phone(phone: str) -> bool:
    """Kenyan phone numbers: 07XXXXXXXX or 01XXXXXXXX"""
    pattern = r"^(07|01)\d{8}$"
    return bool(re.match(pattern, phone))


def validate_password(password: str) -> bool:
    """
    Validate password strength:
    - Minimum 6 characters
    - Preferably 12+ characters for strength
    """
    return len(password) >= 6


def get_password_strength_feedback(password: str) -> dict:
    """
    Analyze password strength and return feedback
    Returns:
    {
        'score': 0-5,
        'feedback': ['...suggestions...'],
        'is_strong': bool
    }
    """
    feedback = []
    score = 0

    if len(password) >= 6:
        score += 1
    else:
        feedback.append("Password must be at least 6 characters")

    if len(password) >= 12:
        score += 1
    else:
        feedback.append("Longer passwords are more secure (12+ characters)")

    if re.search(r"[a-z]", password) and re.search(r"[A-Z]", password):
        score += 1
    else:
        feedback.append("Mix uppercase and lowercase letters")

    if re.search(r"\d", password):
        score += 1
    else:
        feedback.append("Add numbers to your password")

    if re.search(r"[!@#$%^&*\-_=+\[\]{};:'\",.<>?/\\|`~]", password):
        score += 1
    else:
        feedback.append("Add special characters (!@#$%^&*) for extra security")

    return {
        'score': score,
        'feedback': feedback[:2],  # Top 2 suggestions
        'is_strong': score >= 4
    }


def validate_required(data: dict, fields: list) -> Optional[str]:
    """Returns the first missing field name, or None if all present."""
    for field in fields:
        if not data.get(field):
            return field
    return None