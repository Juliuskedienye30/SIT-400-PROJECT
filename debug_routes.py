#!/usr/bin/env python
"""Debug the 308 redirect issue"""

import sys
import json
sys.path.insert(0, '/home/julius/Development/code/se-prep/phase-5/SIT-400-PROJECT/backend')

from app import create_app
from app.extensions import db

# Initialize app
app = create_app()
client = app.test_client()

with app.app_context():
    db.create_all()
    
    # Register first
    resp = client.post('/api/auth/register', json={
        "name": "Test Guide",
        "email": "guide@test.com",
        "password": "password123",
        "role": "guide"
    })
    token = resp.get_json()['token']
    
    headers = {"Authorization": f"Bearer {token}"}
    
    print("Testing different URL variations:")
    
    # Test 1: No trailing slash
    print("\n1. POST /api/listings (no trailing slash)")
    resp = client.post('/api/listings', 
        json={"title": "Test", "destination": "Mara", "price": 1000},
        headers=headers
    )
    print(f"   Status: {resp.status_code}")
    print(f"   Headers: {dict(resp.headers)}")
    if resp.status_code == 308:
        print(f"   Location: {resp.headers.get('Location')}")
    
    # Test 2: With trailing slash
    print("\n2. POST /api/listings/ (with trailing slash)")
    resp = client.post('/api/listings/',
        json={"title": "Test", "destination": "Mara", "price": 1000},
        headers=headers
    )
    print(f"   Status: {resp.status_code}")
    print(f"   Response: {resp.get_json()}")
    
    # Test 3: GET all listings
    print("\n3. GET /api/listings")
    resp = client.get('/api/listings')
    print(f"   Status: {resp.status_code}")
    print(f"   Response: {resp.get_json()}")
