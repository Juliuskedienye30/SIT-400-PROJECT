from dotenv import load_dotenv
load_dotenv()

from app import create_app
from app.extensions import db
from app.models import User, Listing, Verification, Booking, Rating
from datetime import date, timedelta
import random

app = create_app()

with app.app_context():

    # ── Wipe & recreate ─────────────────────────────────────
    db.drop_all()
    db.create_all()

    # ════════════════════════════════════════════════════════
    # ADMIN USERS
    # ════════════════════════════════════════════════════════
    admin1 = User(name="System Admin",    email="admin@travelhub.com",  role="admin", is_verified=True)
    admin1.set_password("admin123")

    admin2 = User(name="DQA Manager",     email="dqa@travelhub.com",    role="admin", is_verified=True)
    admin2.set_password("admin123")

    # ════════════════════════════════════════════════════════
    # VERIFIED GUIDES
    # ════════════════════════════════════════════════════════
    guide1 = User(name="James Kariuki",   email="james@guide.com",      role="guide", is_verified=True)
    guide1.set_password("guide123")

    guide2 = User(name="Amina Wanjiru",   email="amina@guide.com",      role="guide", is_verified=True)
    guide2.set_password("guide123")

    guide3 = User(name="Samuel Mwenda",   email="samuel@guide.com",     role="guide", is_verified=True)
    guide3.set_password("guide123")

    guide4 = User(name="Grace Achieng",   email="grace@guide.com",      role="guide", is_verified=True)
    guide4.set_password("guide123")

    guide5 = User(name="David Kipchoge",  email="david@guide.com",      role="guide", is_verified=True)
    guide5.set_password("guide123")

    # ── Unverified / Pending Guides ──────────────────────────
    guide6 = User(name="Peter Otieno",    email="peter@guide.com",      role="guide", is_verified=False)
    guide6.set_password("guide123")

    guide7 = User(name="Fatuma Hassan",   email="fatuma@guide.com",     role="guide", is_verified=False)
    guide7.set_password("guide123")

    guide8 = User(name="Brian Mutua",     email="brian@guide.com",      role="guide", is_verified=False)
    guide8.set_password("guide123")

    # ════════════════════════════════════════════════════════
    # TRAVELLERS
    # ════════════════════════════════════════════════════════
    traveler1 = User(name="Alice Mwangi",    email="alice@user.com",    role="traveler")
    traveler1.set_password("user123")

    traveler2 = User(name="Bob Kamau",       email="bob@user.com",      role="traveler")
    traveler2.set_password("user123")

    traveler3 = User(name="Claire Njoki",    email="claire@user.com",   role="traveler")
    traveler3.set_password("user123")

    traveler4 = User(name="Daniel Ouma",     email="daniel@user.com",   role="traveler")
    traveler4.set_password("user123")

    traveler5 = User(name="Emily Chebet",    email="emily@user.com",    role="traveler")
    traveler5.set_password("user123")

    traveler6 = User(name="Frank Githinji",  email="frank@user.com",    role="traveler")
    traveler6.set_password("user123")

    traveler7 = User(name="Hannah Wambui",   email="hannah@user.com",   role="traveler")
    traveler7.set_password("user123")

    traveler8 = User(name="Ian Ochieng",     email="ian@user.com",      role="traveler")
    traveler8.set_password("user123")

    db.session.add_all([
        admin1, admin2,
        guide1, guide2, guide3, guide4, guide5,
        guide6, guide7, guide8,
        traveler1, traveler2, traveler3, traveler4,
        traveler5, traveler6, traveler7, traveler8,
    ])
    db.session.commit()

    # ════════════════════════════════════════════════════════
    # VERIFICATIONS
    # ════════════════════════════════════════════════════════
    verifications = [
        # Approved
        Verification(guide_id=guide1.id, doc_type="national_id",    doc_path="docs/james_id.pdf",   status="approved", admin_note="All documents verified."),
        Verification(guide_id=guide2.id, doc_type="national_id",    doc_path="docs/amina_id.pdf",   status="approved", admin_note="License confirmed with KTB."),
        Verification(guide_id=guide3.id, doc_type="tour_license",   doc_path="docs/samuel_lic.pdf", status="approved", admin_note="Verified guide since 2019."),
        Verification(guide_id=guide4.id, doc_type="national_id",    doc_path="docs/grace_id.pdf",   status="approved", admin_note="Identity and license cleared."),
        Verification(guide_id=guide5.id, doc_type="tour_license",   doc_path="docs/david_lic.pdf",  status="approved", admin_note="Certified by KATO."),
        # Pending
        Verification(guide_id=guide6.id, doc_type="national_id",    doc_path="docs/peter_id.pdf",   status="pending",  admin_note=""),
        Verification(guide_id=guide7.id, doc_type="tour_license",   doc_path="docs/fatuma_lic.pdf", status="pending",  admin_note=""),
        # Rejected
        Verification(guide_id=guide8.id, doc_type="national_id",    doc_path="docs/brian_id.pdf",   status="rejected", admin_note="Document unclear. Please resubmit."),
    ]
    db.session.add_all(verifications)
    db.session.commit()

    # ════════════════════════════════════════════════════════
    # LISTINGS
    # Unsplash images: free to use under the Unsplash License.
    # Format: https://images.unsplash.com/photo-{id}?w=800&q=80
    # ════════════════════════════════════════════════════════
    listings = [
        # ── James Kariuki ───────────────────────────────────
        Listing(
            guide_id=guide1.id,
            title="Nairobi City Tour",
            description="Explore the heart of Nairobi — the CBD, Westlands, Karen Blixen Museum, and the Giraffe Centre. A perfect blend of history, culture, and wildlife.",
            destination="Nairobi",
            price=3500,
            duration="1 day",
            max_guests=8,
            # Nairobi skyline / busy city street — Michael Njoroge (@activatemedia)
            image_url="https://images.unsplash.com/photo-1669977815749-d86e0c6f2d5d?w=800&q=80",
        ),
        Listing(
            guide_id=guide1.id,
            title="Maasai Mara Safari",
            description="Witness the Great Wildebeest Migration on this 3-day all-inclusive safari. Includes game drives, bush meals, and luxury tented camp accommodation.",
            destination="Maasai Mara",
            price=25000,
            duration="3 days",
            max_guests=6,
            # Maasai Mara savannah with wildebeest & jeep — Carlos Torres (@elcarito)
            image_url="https://images.unsplash.com/photo-1554457945-ba5df6648602?w=800&q=80",
        ),
        Listing(
            guide_id=guide1.id,
            title="Naivasha & Hell's Gate Day Trip",
            description="Cycle through Hell's Gate National Park, spot wildlife, then relax on Lake Naivasha with an optional boat ride.",
            destination="Naivasha",
            price=5500,
            duration="1 day",
            max_guests=10,
            # Hell's Gate plateau / cliffs — Antony Trivet (@antonytrivet)
            image_url="https://images.unsplash.com/photo-1672493853418-5a1f3f2e7b93?w=800&q=80",
        ),

        # ── Amina Wanjiru ───────────────────────────────────
        Listing(
            guide_id=guide2.id,
            title="Mount Kenya Hike",
            description="Summit Point Lenana (4985m) on this guided 4-day trek via the Chogoria route. Includes porter support, meals, and park fees.",
            destination="Mount Kenya",
            price=18000,
            duration="4 days",
            max_guests=10,
            # Oryx herd with Mount Kenya in background — David Clode (@davidclode)
            image_url="https://images.unsplash.com/photo-1536183922588-166604504d5e?w=800&q=80",
        ),
        Listing(
            guide_id=guide2.id,
            title="Diani Beach Getaway",
            description="Unwind on Diani's pristine white sand beaches. Package includes snorkeling, dhow cruise, and seafood dinner.",
            destination="Diani, Mombasa",
            price=12000,
            duration="2 days",
            max_guests=12,
            # Diani Beach, Kenya coastline — Ezekiel Kilimo (@ezek)
            image_url="https://images.unsplash.com/photo-1667743019978-f73f69a2fc83?w=800&q=80",
        ),
        Listing(
            guide_id=guide2.id,
            title="Amboseli Elephant Safari",
            description="Observe hundreds of elephants against the stunning backdrop of Mount Kilimanjaro. Includes two game drives and lodge accommodation.",
            destination="Amboseli",
            price=20000,
            duration="2 days",
            max_guests=6,
            # Elephants at Amboseli, Kenya — Neil and Zulma Scott (@valenciascott)
            image_url="https://images.unsplash.com/photo-1592838064575-70ed626d3a0e?w=800&q=80",
        ),

        # ── Samuel Mwenda ───────────────────────────────────
        Listing(
            guide_id=guide3.id,
            title="Tsavo East & West Explorer",
            description="Discover Kenya's largest national park — red elephants, Mzima Springs, and Lugard Falls. 3-day package with full board.",
            destination="Tsavo",
            price=22000,
            duration="3 days",
            max_guests=8,
            # Elephant at Tsavo East National Park — Michelangelo Azzariti
            image_url="https://images.unsplash.com/photo-1657638789778-f95a8e5a3cca?w=800&q=80",
        ),
        Listing(
            guide_id=guide3.id,
            title="Lamu Old Town Cultural Tour",
            description="Step back in time in the UNESCO-listed Lamu Old Town. Explore Swahili architecture, spice markets, and dhow boat rides.",
            destination="Lamu",
            price=15000,
            duration="2 days",
            max_guests=8,
            # Mombasa resort with palms — Oluwatobi Akindunjoye
            image_url="https://images.unsplash.com/photo-1578894381163-e72c17f2d45f?w=800&q=80",
        ),

        # ── Grace Achieng ───────────────────────────────────
        Listing(
            guide_id=guide4.id,
            title="Lake Nakuru Flamingo Safari",
            description="Visit Lake Nakuru for millions of flamingos, white rhinos, and leopards. Full-day game drive with picnic lunch.",
            destination="Nakuru",
            price=7500,
            duration="1 day",
            max_guests=10,
            # Pink flamingos at Amboseli, Kenya — David Hensley
            image_url="https://images.unsplash.com/photo-1606787364406-a3cdf06c6d0c?w=800&q=80",
        ),
        Listing(
            guide_id=guide4.id,
            title="Samburu National Reserve Safari",
            description="Encounter unique northern species — Grevy's zebra, gerenuk, and Somali ostrich. 3-day package with riverside lodge.",
            destination="Samburu",
            price=28000,
            duration="3 days",
            max_guests=6,
            # Elephant herd in Samburu, Kenya — Photos By Beks (@photosbybeks)
            image_url="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80",
        ),

        # ── David Kipchoge ──────────────────────────────────
        Listing(
            guide_id=guide5.id,
            title="Aberdare National Park Trek",
            description="Night game drive and waterfall hike in the misty Aberdare ranges. Spot elephants, buffaloes, and rare bongos.",
            destination="Aberdare",
            price=9000,
            duration="2 days",
            max_guests=8,
            # Tropical forest waterfall — Sandra Seitamaa (@seitamaaphotography)
            image_url="https://images.unsplash.com/photo-1547150492-da7ff1742941?w=800&q=80",
        ),
        Listing(
            guide_id=guide5.id,
            title="Ol Pejeta Conservancy Visit",
            description="Meet the last northern white rhinos on earth. Includes chimpanzee sanctuary and lion tracking.",
            destination="Ol Pejeta, Nanyuki",
            price=11000,
            duration="1 day",
            max_guests=10,
            # White rhino at Lewa Conservancy, Kenya — David Clode (@davidclode)
            image_url="https://images.unsplash.com/photo-1536436284938-d77c7fd46735?w=800&q=80",
        ),
        Listing(
            guide_id=guide5.id,
            title="Rift Valley Lakes Tour",
            description="Visit Lakes Elementaita, Nakuru, and Bogoria in one scenic road trip across the Great Rift Valley.",
            destination="Rift Valley",
            price=8500,
            duration="2 days",
            max_guests=12,
            # Samburu hills / Rift Valley landscape — David Clode (@davidclode)
            image_url="https://images.unsplash.com/photo-1536183933891-c02e98a7f2e1?w=800&q=80",
        ),
    ]

    db.session.add_all(listings)
    db.session.commit()

    # ════════════════════════════════════════════════════════
    # BOOKINGS
    # ════════════════════════════════════════════════════════
    today = date.today()

    bookings = [
        # Confirmed bookings
        Booking(traveler_id=traveler1.id, listing_id=listings[0].id,  date=today - timedelta(days=10), guests=2,  amount=7000,  phone="0712345001", status="confirmed", mpesa_ref="RB12AB3456"),
        Booking(traveler_id=traveler1.id, listing_id=listings[1].id,  date=today - timedelta(days=30), guests=2,  amount=50000, phone="0712345001", status="confirmed", mpesa_ref="RB12AB3457"),
        Booking(traveler_id=traveler2.id, listing_id=listings[3].id,  date=today - timedelta(days=5),  guests=3,  amount=54000, phone="0722345002", status="confirmed", mpesa_ref="RB12AB3458"),
        Booking(traveler_id=traveler3.id, listing_id=listings[4].id,  date=today - timedelta(days=15), guests=2,  amount=24000, phone="0733345003", status="confirmed", mpesa_ref="RB12AB3459"),
        Booking(traveler_id=traveler4.id, listing_id=listings[5].id,  date=today - timedelta(days=20), guests=4,  amount=80000, phone="0744345004", status="confirmed", mpesa_ref="RB12AB3460"),
        Booking(traveler_id=traveler5.id, listing_id=listings[6].id,  date=today - timedelta(days=8),  guests=2,  amount=44000, phone="0755345005", status="confirmed", mpesa_ref="RB12AB3461"),
        Booking(traveler_id=traveler6.id, listing_id=listings[8].id,  date=today - timedelta(days=3),  guests=3,  amount=22500, phone="0766345006", status="confirmed", mpesa_ref="RB12AB3462"),
        Booking(traveler_id=traveler7.id, listing_id=listings[9].id,  date=today - timedelta(days=45), guests=2,  amount=56000, phone="0777345007", status="confirmed", mpesa_ref="RB12AB3463"),
        Booking(traveler_id=traveler8.id, listing_id=listings[10].id, date=today - timedelta(days=12), guests=2,  amount=18000, phone="0788345008", status="confirmed", mpesa_ref="RB12AB3464"),

        # Pending bookings
        Booking(traveler_id=traveler1.id, listing_id=listings[2].id,  date=today + timedelta(days=7),  guests=4,  amount=22000, phone="0712345001", status="pending"),
        Booking(traveler_id=traveler3.id, listing_id=listings[7].id,  date=today + timedelta(days=14), guests=2,  amount=30000, phone="0733345003", status="pending"),
        Booking(traveler_id=traveler5.id, listing_id=listings[11].id, date=today + timedelta(days=10), guests=3,  amount=33000, phone="0755345005", status="pending"),

        # Cancelled bookings
        Booking(traveler_id=traveler2.id, listing_id=listings[12].id, date=today - timedelta(days=2),  guests=2,  amount=17000, phone="0722345002", status="cancelled"),
        Booking(traveler_id=traveler4.id, listing_id=listings[0].id,  date=today - timedelta(days=1),  guests=1,  amount=3500,  phone="0744345004", status="cancelled"),
    ]

    db.session.add_all(bookings)
    db.session.commit()

    # ════════════════════════════════════════════════════════
    # RATINGS
    # ════════════════════════════════════════════════════════
    reviews = [
        # Nairobi City Tour
        Rating(traveler_id=traveler1.id, listing_id=listings[0].id, score=5, comment="James was fantastic! Very knowledgeable about Nairobi's history. Highly recommend."),
        Rating(traveler_id=traveler4.id, listing_id=listings[0].id, score=4, comment="Great tour, good pace. Would have loved to spend more time at the Giraffe Centre."),

        # Maasai Mara Safari
        Rating(traveler_id=traveler1.id, listing_id=listings[1].id, score=5, comment="Life-changing experience! Saw the Big Five in one day. James is a true professional."),

        # Mount Kenya Hike
        Rating(traveler_id=traveler2.id, listing_id=listings[3].id, score=5, comment="Amina is an excellent guide. Her knowledge of the mountain flora was incredible."),

        # Diani Beach
        Rating(traveler_id=traveler3.id, listing_id=listings[4].id, score=4, comment="Beautiful beaches, great snorkeling. The dhow cruise was the highlight."),

        # Amboseli Safari
        Rating(traveler_id=traveler4.id, listing_id=listings[5].id, score=5, comment="Elephants with Kilimanjaro behind them — a view I will never forget. 10/10!"),

        # Tsavo
        Rating(traveler_id=traveler5.id, listing_id=listings[6].id, score=4, comment="Samuel is very experienced. The red elephants were amazing. Food was great too."),

        # Lake Nakuru
        Rating(traveler_id=traveler6.id, listing_id=listings[8].id, score=5, comment="Thousands of flamingos! Grace handled everything perfectly. Will book again."),

        # Samburu
        Rating(traveler_id=traveler7.id, listing_id=listings[9].id, score=5, comment="Remote, authentic, and breathtaking. Grace arranged an unforgettable trip."),

        # Aberdare Trek
        Rating(traveler_id=traveler8.id, listing_id=listings[10].id, score=4, comment="Night game drive was thrilling. David knows these forests inside out."),
    ]

    db.session.add_all(reviews)
    db.session.commit()

    # ════════════════════════════════════════════════════════
    # SUMMARY
    # ════════════════════════════════════════════════════════
    print("\n✅ Database seeded successfully!")
    print("═══════════════════════════════════════════════════")
    print(f"  Admins     : 2")
    print(f"  Guides     : 8  (5 verified, 2 pending, 1 rejected)")
    print(f"  Travellers : 8")
    print(f"  Listings   : {len(listings)}")
    print(f"  Bookings   : {len(bookings)}  (9 confirmed, 3 pending, 2 cancelled)")
    print(f"  Ratings    : {len(reviews)}")
    print("═══════════════════════════════════════════════════")
    print("\n🔑 Login Credentials")
    print("───────────────────────────────────────────────────")
    print("  admin@travelhub.com     / admin123   (Admin)")
    print("  dqa@travelhub.com       / admin123   (Admin)")
    print("  james@guide.com         / guide123   (Guide ✓)")
    print("  amina@guide.com         / guide123   (Guide ✓)")
    print("  samuel@guide.com        / guide123   (Guide ✓)")
    print("  grace@guide.com         / guide123   (Guide ✓)")
    print("  david@guide.com         / guide123   (Guide ✓)")
    print("  peter@guide.com         / guide123   (Guide - pending)")
    print("  fatuma@guide.com        / guide123   (Guide - pending)")
    print("  brian@guide.com         / guide123   (Guide - rejected)")
    print("  alice@user.com          / user123    (Traveller)")
    print("  bob@user.com            / user123    (Traveller)")
    print("  claire@user.com         / user123    (Traveller)")
    print("  daniel@user.com         / user123    (Traveller)")
    print("  emily@user.com          / user123    (Traveller)")
    print("  frank@user.com          / user123    (Traveller)")
    print("  hannah@user.com         / user123    (Traveller)")
    print("  ian@user.com            / user123    (Traveller)")
    print("───────────────────────────────────────────────────\n")