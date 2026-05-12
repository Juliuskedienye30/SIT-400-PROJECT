#!/usr/bin/env python
"""Simplified test to debug the API"""

import sys
sys.path.insert(0, '/home/julius/Development/code/se-prep/phase-5/SIT-400-PROJECT/backend')

from app import create_app
from app.extensions import db
from app.models import User, Listing

# Initialize app
app = create_app()

with app.app_context():
    # Create tables
    print("Creating database tables...")
    db.create_all()
    print("✓ Tables created")
    
    # Test creating a user
    print("\n1. Testing user creation...")
    user = User(
        name="Test Guide",
        email="testguide@test.com",
        role="guide"
    )
    user.set_password("password123")
    
    try:
        db.session.add(user)
        db.session.commit()
        print(f"✓ User created: ID={user.id}")
    except Exception as e:
        db.session.rollback()
        print(f"✗ Error creating user: {e}")
        sys.exit(1)
    
    # Test creating a listing
    print("\n2. Testing listing creation...")
    listing = Listing(
        guide_id=user.id,
        title="Test Safari",
        destination="Masai Mara",
        description="A great safari",
        category="Safari",
        price=45000.0,
        duration="3",
        max_guests=8
    )
    
    try:
        db.session.add(listing)
        db.session.commit()
        print(f"✓ Listing created: ID={listing.id}")
    except Exception as e:
        db.session.rollback()
        print(f"✗ Error creating listing: {e}")
        sys.exit(1)
    
    # Test to_dict methods
    print("\n3. Testing to_dict methods...")
    try:
        user_dict = user.to_dict()
        print(f"✓ User to_dict: {user_dict}")
        
        listing_dict = listing.to_dict()
        print(f"✓ Listing to_dict: OK")
    except Exception as e:
        print(f"✗ Error in to_dict: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

print("\n✓ All database tests passed!")
