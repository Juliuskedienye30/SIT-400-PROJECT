#!/usr/bin/env python
"""Test script to verify Travel Hub API functionality"""

import requests
import json
from time import sleep

BASE_URL = "http://localhost:5000/api"

def test_auth():
    """Test authentication endpoints"""
    print("\n=== TESTING AUTHENTICATION ===")
    
    # Register a new user as guide
    print("\n1. Registering a guide user...")
    register_data = {
        "name": "James Omondi",
        "email": "guide@test.com",
        "password": "password123",
        "role": "guide"
    }
    
    resp = requests.post(f"{BASE_URL}/auth/register", json=register_data)
    print(f"Status: {resp.status_code}")
    print(f"Response: {json.dumps(resp.json(), indent=2)}")
    
    if resp.status_code != 201:
        print("❌ Registration failed!")
        return None
    
    result = resp.json()
    token = result.get("token")
    user = result.get("user")
    
    print(f"✓ User registered: {user['email']}")
    print(f"✓ Token: {token[:20]}...")
    
    return token

def test_listing_creation(token):
    """Test listing creation"""
    print("\n=== TESTING LISTING CREATION ===")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    listing_data = {
        "title": "Masai Mara Safari Experience",
        "destination": "Masai Mara",
        "description": "3-day safari with Big Five viewing and traditional Maasai village visit",
        "price": 45000,
        "duration": "3",
        "category": "Safari",
        "max_guests": 8
    }
    
    print("\n1. Creating a listing...")
    print(f"Payload: {json.dumps(listing_data, indent=2)}")
    
    resp = requests.post(f"{BASE_URL}/listings", json=listing_data, headers=headers)
    print(f"\nStatus: {resp.status_code}")
    print(f"Response: {json.dumps(resp.json(), indent=2)}")
    
    if resp.status_code == 201:
        print("✓ Listing created successfully!")
        return resp.json().get("listing")
    else:
        print("❌ Listing creation failed!")
        return None

def test_get_listings():
    """Test retrieving listings"""
    print("\n=== TESTING GET LISTINGS ===")
    
    print("\n1. Getting all listings...")
    resp = requests.get(f"{BASE_URL}/listings")
    print(f"Status: {resp.status_code}")
    result = resp.json()
    print(f"Listings count: {len(result.get('listings', []))}")
    if resp.status_code == 200:
        print("✓ Retrieved listings successfully!")
    else:
        print("❌ Failed to get listings!")
    
    return result

def main():
    print("Starting Travel Hub API Tests...")
    print(f"Base URL: {BASE_URL}")
    
    # Give backend time to start
    sleep(2)
    
    # Test auth
    token = test_auth()
    if not token:
        print("\n❌ Authentication test failed. Stopping.")
        return
    
    # Test listing creation
    listing = test_listing_creation(token)
    
    # Test get listings
    listings = test_get_listings()
    
    print("\n=== TEST SUMMARY ===")
    print("✓ All critical tests completed")

if __name__ == "__main__":
    main()
