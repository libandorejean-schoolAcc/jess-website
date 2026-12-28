/* ============================================================
   Jessica Llego — Personal Real Estate Website
   File: js/listings-data.js
   ------------------------------------------------------------
   This is the only file you need to edit to update contact
   details, listings, prices, photos and availability.
   No build step required — save and refresh.

   PREVIEW NOTICE:
   Listings, prices and photos below are SAMPLE data for client
   review only. Replace them with verified listings and approved
   photos before launch. Photos are free-license Unsplash
   placeholders (see assets/photos/CREDITS.md).
   ============================================================ */

window.SITE_CONFIG = {
  brand: "Jessica Llego",
  role: "Licensed Real Estate Broker",
  market: "Philippines",

  /* Set to false once real contact links, listings and photos are in place.
     While true, a small "Preview build" note is shown in the footer. */
  previewMode: true,

  contact: {
    /* TODO: replace every demo value below with Jessica's verified links */
    messenger: "https://m.me/your-page-name",
    facebook: "https://www.facebook.com/your-page-name",
    instagram: "https://www.instagram.com/your-page-name",
    tiktok: "https://www.tiktok.com/@your-page-name",
    email: "hello@jessicallego.example",
    phone: "+639000000000",
    phoneDisplay: "+63 900 000 0000"
  },

  /* Copied to the clipboard when a visitor opens Messenger from the site,
     because m.me links cannot carry a prefilled message by themselves. */
  defaultInquiry:
    "Hi Jessica, I'm interested in learning more about your property listings."
};

/* ------------------------------------------------------------
   PROPERTY CATEGORIES
   Only categories that actually have listings are displayed.
   icon: "house" | "condo" | "townhouse"
   ------------------------------------------------------------ */
window.CATEGORIES = [
  {
    key: "house",
    label: "House & Lot",
    icon: "house",
    tagline: "Space to grow, room to breathe.",
    description:
      "Freestanding family homes and private residences with their own lot — for buyers looking for space, privacy and long-term value."
  },
  {
    key: "condo",
    label: "Condominiums",
    icon: "condo",
    tagline: "City living, close to everything.",
    description:
      "Well-located units in secure developments with curated amenities — ideal for professionals, couples and investors."
  },
  {
    key: "townhouse",
    label: "Townhouses",
    icon: "townhouse",
    tagline: "Low-maintenance living in the city.",
    description:
      "Multi-level homes with private entries — a practical middle ground between a house and a condominium."
  }
];

/* ------------------------------------------------------------
   FEATURED LISTINGS (sample data — 5 properties)
   ------------------------------------------------------------
   status        "sale" or "rent"
   statusLabel   "FOR SALE" or "FOR RENT"
   category      must match a key in CATEGORIES
   priceLabel    display string — use "Inquire for price" if unverified
   cardFacts     short facts shown on the listing card (max 4 reads best)
   specs         only include facts that are actually supplied
   features      array of strings
   terms         array of strings (payment / rental terms)
   notes         short string (optional)
   photos        first photo is used on the card; all photos appear
                 in the detail drawer gallery
   ------------------------------------------------------------ */
window.LISTINGS = [
  {
    id: "ridge-house",
    name: "The Ridge House",
    type: "House & Lot",
    category: "house",
    status: "sale",
    statusLabel: "FOR SALE",
    location: "Tagaytay City, Cavite",
    locationShort: "Tagaytay City",
    collection: "Featured Collection · Tagaytay",
    price: 18500000,
    priceLabel: "₱18,500,000",
    availability: "Available",
    summary:
      "A contemporary hillside home framed by mature trees, with open-plan living, a private garden and cool Tagaytay air just minutes from the ridge.",
    cardFacts: ["4 Bedrooms", "3 Bathrooms", "280 sqm", "2 Parking"],
    specs: [
      { label: "Property type", value: "House & Lot" },
      { label: "Floor area", value: "280 sqm" },
      { label: "Lot area", value: "420 sqm" },
      { label: "Bedrooms", value: "4" },
      { label: "Bathrooms", value: "3" },
      { label: "Parking", value: "2 slots" },
      { label: "Furnishing", value: "Semi-furnished" },
      { label: "Availability", value: "Available" }
    ],
    features: [
      "Open-plan living and dining area",
      "Full kitchen with island counter",
      "Mature garden and al fresco corner",
      "Maid's room with separate bath",
      "Gated community with 24/7 security",
      "Minutes to Tagaytay Ridge and dining spots"
    ],
    terms: [
      "Reservation and payment terms available upon inquiry.",
      "Price excludes transfer and registration costs."
    ],
    notes: "Ideal as a full-time family home or a weekend retreat.",
    photos: [
      {
        src: "assets/photos/p1-1.jpg",
        alt: "Modern dark-clad house with large glass windows glowing at dusk, framed by a mature tree and lawn"
      },
      {
        src: "assets/photos/p1-2.jpg",
        alt: "Bright open living room with a staircase, timber wall and glass doors to the garden"
      },
      {
        src: "assets/photos/p1-3.jpg",
        alt: "White kitchen with a large island, timber cabinetry and three pendant lights"
      }
    ]
  },
  {
    id: "casa-alba",
    name: "Casa Alba",
    type: "House & Lot",
    category: "house",
    status: "sale",
    statusLabel: "FOR SALE",
    location: "Alabang, Muntinlupa City",
    locationShort: "Alabang",
    collection: "Featured Collection · Alabang",
    price: 32000000,
    priceLabel: "₱32,000,000",
    availability: "Limited availability",
    summary:
      "A bright, generously proportioned family residence with a private pool, covered lanai and landscaped grounds in one of Alabang's most sought-after enclaves.",
    cardFacts: ["5 Bedrooms", "4 Bathrooms", "350 sqm", "3 Parking"],
    specs: [
      { label: "Property type", value: "House & Lot" },
      { label: "Floor area", value: "350 sqm" },
      { label: "Lot area", value: "520 sqm" },
      { label: "Bedrooms", value: "5" },
      { label: "Bathrooms", value: "4" },
      { label: "Parking", value: "3 slots" },
      { label: "Furnishing", value: "Unfurnished" },
      { label: "Availability", value: "Limited availability" }
    ],
    features: [
      "Private swimming pool and sun deck",
      "Covered lanai for entertaining",
      "Open-plan living room with glass doors",
      "Walk-in closet in the master suite",
      "Landscaped front and rear gardens",
      "24/7 guarded subdivision"
    ],
    terms: [
      "Reservation and payment terms available upon inquiry.",
      "Price excludes transfer and registration costs."
    ],
    notes: "One of two available homes in this release. Viewing is by appointment.",
    photos: [
      {
        src: "assets/photos/p2-1.jpg",
        alt: "White two-storey family house with a swimming pool, balcony and tropical palms"
      },
      {
        src: "assets/photos/p2-2.jpg",
        alt: "Open living room with floor-to-ceiling glass, timber feature wall and modern seating"
      },
      {
        src: "assets/photos/p2-3.jpg",
        alt: "Serene bedroom with white linens, reading chair and glass doors leading outside"
      }
    ]
  },
  {
    id: "skyline-one",
    name: "Skyline One Residences",
    type: "Condominium",
    category: "condo",
    status: "sale",
    statusLabel: "FOR SALE",
    location: "Bonifacio Global City, Taguig",
    locationShort: "BGC, Taguig",
    collection: "Featured Collection · Bonifacio Global City",
    price: 16800000,
    priceLabel: "₱16,800,000",
    availability: "Available",
    summary:
      "A two-bedroom corner unit on a high floor, with sweeping city views, a sleek open kitchen and full access to hotel-grade amenities.",
    cardFacts: ["2 Bedrooms", "2 Bathrooms", "96 sqm", "1 Parking"],
    specs: [
      { label: "Property type", value: "Condominium (2-bedroom corner unit)" },
      { label: "Floor area", value: "96 sqm" },
      { label: "Bedrooms", value: "2" },
      { label: "Bathrooms", value: "2" },
      { label: "Parking", value: "1 slot" },
      { label: "Furnishing", value: "Fully furnished" },
      { label: "Availability", value: "Available" }
    ],
    features: [
      "High-floor corner unit with city skyline views",
      "Fully furnished with designer pieces",
      "Open kitchen with breakfast counter",
      "Concierge, pool, gym and function rooms",
      "Steps to High Street, offices and dining",
      "24/7 security and building maintenance"
    ],
    terms: [
      "Clean title; turn-over subject to the building's turnover process.",
      "Price excludes transfer and registration costs."
    ],
    notes: "Great option for end-users or as a ready rental investment.",
    photos: [
      {
        src: "assets/photos/p3-1.jpg",
        alt: "Modern mid-rise condominium building with dark cladding against a clear blue sky"
      },
      {
        src: "assets/photos/p3-2.jpg",
        alt: "Sleek dining area with black table and glass-walled living space beyond"
      },
      {
        src: "assets/photos/p3-3.jpg",
        alt: "Hotel-style bedroom with an upholstered bed, warm lamps and a brass chandelier"
      }
    ]
  },
  {
    id: "harbour-view-loft",
    name: "Harbour View Loft",
    type: "Condominium",
    category: "condo",
    status: "rent",
    statusLabel: "FOR RENT",
    location: "Cebu IT Park, Lahug, Cebu City",
    locationShort: "Cebu IT Park",
    collection: "Featured Collection · Cebu IT Park",
    price: 48000,
    priceLabel: "₱48,000 / month",
    availability: "Available",
    summary:
      "A light-filled one-bedroom loft in the heart of Cebu IT Park, styled for easy city living and walkable to offices, cafés and retail.",
    cardFacts: ["1 Bedroom", "1 Bathroom", "58 sqm", "Fully furnished"],
    specs: [
      { label: "Property type", value: "Condominium (1-bedroom loft)" },
      { label: "Floor area", value: "58 sqm" },
      { label: "Bedrooms", value: "1" },
      { label: "Bathrooms", value: "1" },
      { label: "Parking", value: "Optional, separate lease" },
      { label: "Furnishing", value: "Fully furnished" },
      { label: "Availability", value: "Available" }
    ],
    features: [
      "Fully furnished with appliances and houseware",
      "Walking distance to IT Park offices",
      "Swimming pool and fitness gym access",
      "24/7 security and building maintenance",
      "Study and work-from-home corner"
    ],
    terms: [
      "Minimum 1-year lease term.",
      "One month advance, two months deposit.",
      "Utilities (water, electricity, internet) excluded."
    ],
    notes: "Ideal for young professionals or a couple working in the city.",
    photos: [
      {
        src: "assets/photos/p4-1.jpg",
        alt: "Bright loft living room with a green feature wall, tan leather sofa and workspace"
      },
      {
        src: "assets/photos/p4-2.jpg",
        alt: "Dining area with green velvet chairs, round mirror and indoor plants"
      },
      {
        src: "assets/photos/p4-3.jpg",
        alt: "Resort-style swimming pool and modern pavilion amenity at the condominium"
      }
    ]
  },
  {
    id: "lanewood-townhouse",
    name: "Lanewood Townhouse",
    type: "Townhouse",
    category: "townhouse",
    status: "rent",
    statusLabel: "FOR RENT",
    location: "New Manila, Quezon City",
    locationShort: "New Manila",
    collection: "Featured Collection · New Manila",
    price: 85000,
    priceLabel: "₱85,000 / month",
    availability: "Available",
    summary:
      "A modern three-storey townhouse with a private entry, a flexible office nook and a quiet residential address close to schools and commercial hubs.",
    cardFacts: ["3 Bedrooms", "3 Bathrooms", "185 sqm", "1 Parking"],
    specs: [
      { label: "Property type", value: "Townhouse (3-storey)" },
      { label: "Floor area", value: "185 sqm" },
      { label: "Bedrooms", value: "3" },
      { label: "Bathrooms", value: "3" },
      { label: "Parking", value: "1 covered slot" },
      { label: "Furnishing", value: "Semi-furnished" },
      { label: "Availability", value: "Available" }
    ],
    features: [
      "Private entrance with covered garage",
      "Flexible office or study nook",
      "Powder room on the ground floor",
      "Small garden and service area",
      "Minutes to schools, malls and hospitals",
      "Quiet, flood-free residential street"
    ],
    terms: [
      "Minimum 1-year lease term.",
      "One month advance, two months deposit.",
      "Association dues shouldered by the owner."
    ],
    notes: "Best suited for a family or a professional couple.",
    photos: [
      {
        src: "assets/photos/p5-1.jpg",
        alt: "Modern two-storey townhouse with white walls, timber cladding and a small lawn"
      },
      {
        src: "assets/photos/p5-2.jpg",
        alt: "Airy living room with a gallery wall, tan sofa and large bright windows"
      },
      {
        src: "assets/photos/p5-3.jpg",
        alt: "Study nook with a green accent wall, writing desk and framed prints"
      }
    ]
  }
];
