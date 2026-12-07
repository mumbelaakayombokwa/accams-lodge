export interface Room {
  id: string;
  name: string;
  category: 'double' | 'twin' | 'family';
  rate: number;
  beds: string;
  guests: string;
  size: string;
  img: string;
  desc: string;
  amenities: string[];
}

export interface Branch {
  key: 'mongu' | 'lusaka' | 'kalabo';
  name: string;
  address: string;
  phone: string;
  displayPhone: string;
  coords: [number, number];
  subtitle: string;
  highlights: string[];
  rooms: Room[];
}

export const DAY_PASSES = {
  individual: { label: 'Individual Pass', price: 1500 },
  couples: { label: 'Couples Pass', price: 2750 },
  family: { label: 'Family of 4 Pass', price: 5000 },
  playpark: { label: "Kids' Play Park Access", price: 50 },
};

export const BRANCHES: Record<string, Branch> = {
  mongu: {
    key: 'mongu',
    name: 'Mongu',
    address: 'Along Limulunga Rd, Mongu',
    phone: '260770635332',
    displayPhone: '0770 635 332',
    coords: [-15.2484, 23.1274],
    subtitle: 'Peaceful garden retreats along Limulunga Road with two outdoor pools, shaded dining terraces, and family event lawns.',
    highlights: ['2 Outdoor Pools + Kids Pool', 'Free English Breakfast', 'Lush Wedding Lawns', 'Free Wi-Fi & Parking'],
    rooms: [
      { id: 'mng-std-double', name: 'Standard Double Room', category: 'double', rate: 950, beds: '1 Double Bed', guests: '2 Adults', size: '26 m²', img: '/images/room-double.jpg', desc: 'Garden-facing room with air conditioning, rainfall shower, and daily English breakfast.', amenities: ['Free Breakfast', 'Air Conditioning', 'Free Wi-Fi'] },
      { id: 'mng-std-twin', name: 'Standard Twin Room', category: 'twin', rate: 1050, beds: '2 Single Beds', guests: '2 Adults', size: '28 m²', img: '/images/room-double.jpg', desc: 'Ideal for colleagues or friends traveling together with poolside access.', amenities: ['Twin Beds', 'Pool Access', 'Free Wi-Fi'] },
      { id: 'mng-fam-chalet', name: 'Garden Family Chalet', category: 'family', rate: 1750, beds: '1 King + 2 Singles', guests: 'Family (4)', size: '48 m²', img: '/images/room-family.jpg', desc: 'Spacious two-bedroom chalet with private lounge overlooking the manicured gardens.', amenities: ['2 Bedrooms', 'Private Lounge', 'Kids Pool Access'] }
    ]
  },
  lusaka: {
    key: 'lusaka',
    name: 'Lusaka',
    address: '89 Mutobe Rd, Roma Township, Lusaka',
    phone: '260979569759',
    displayPhone: '0979 569 759',
    coords: [-15.3671, 28.3129],
    subtitle: '36 serene guestrooms in Roma Township—minutes from Arcades & Mulungushi Conference Centre, with poolside bar and 84 m² conference space.',
    highlights: ['36 Guestrooms', 'Poolside Bar & Rooftop Terrace', '84 m² Conference Space', 'Free English Breakfast'],
    rooms: [
      { id: 'lsk-std-double', name: 'Standard Double Room', category: 'double', rate: 1100, beds: '1 Double Bed', guests: '2 Adults', size: '28 m²', img: '/images/room-double.jpg', desc: 'Garden-view room with rainfall shower, laptop workspace, and English breakfast.', amenities: ['Workspace', 'Rainfall Shower', 'Free Breakfast'] },
      { id: 'lsk-exec-double', name: 'Executive Double Suite', category: 'double', rate: 1450, beds: '1 King Bed', guests: '2 Adults', size: '34 m²', img: '/images/room-double.jpg', desc: 'Upgraded executive suite in Roma with private patio and poolside bar access.', amenities: ['King Bed', 'Private Patio', 'Poolside Bar'] },
      { id: 'lsk-std-twin', name: 'Standard Twin Room', category: 'twin', rate: 1150, beds: '2 Twin Beds', guests: '2 Adults', size: '28 m²', img: '/images/room-family.jpg', desc: 'Twin-bedded room suited for conference delegates and NGO teams.', amenities: ['2 Twin Beds', 'Free Wi-Fi', 'Secure Parking'] },
      { id: 'lsk-fam-chalet', name: 'Roma Family Suite', category: 'family', rate: 2100, beds: '1 King + 2 Singles', guests: 'Family (4)', size: '52 m²', img: '/images/room-family.jpg', desc: 'Generous family accommodation with lounge seating and direct pool access.', amenities: ['Sleeps 4', 'Lounge Area', 'Outdoor Pool'] }
    ]
  },
  kalabo: {
    key: 'kalabo',
    name: 'Kalabo',
    address: 'Kalabo Town, Western Province',
    phone: '260973770046',
    displayPhone: '0973 770 046',
    coords: [-14.9911, 22.6789],
    subtitle: 'Warm Western Province hospitality in Kalabo Town—an ideal base for Barotse Floodplain visits, NGO fieldwork, and relaxed retreats.',
    highlights: ['Central Kalabo Town', 'All-Day Dining', 'Secure Parking', 'Group Friendly'],
    rooms: [
      { id: 'klb-std-double', name: 'Standard Double Room', category: 'double', rate: 850, beds: '1 Double Bed', guests: '2 Adults', size: '24 m²', img: '/images/room-double.jpg', desc: 'Quiet AC double room with en-suite bathroom, Wi-Fi, and hearty breakfast.', amenities: ['Free Breakfast', 'Air Conditioning', 'Free Wi-Fi'] },
      { id: 'klb-std-twin', name: 'Standard Twin Room', category: 'twin', rate: 950, beds: '2 Single Beds', guests: '2 Adults', size: '26 m²', img: '/images/room-double.jpg', desc: 'Practical twin room tailored for NGO teams and regional visitors.', amenities: ['2 Single Beds', 'Work Desk', 'Secure Parking'] },
      { id: 'klb-fam-chalet', name: 'Kalabo Family Chalet', category: 'family', rate: 1600, beds: '1 King + 2 Singles', guests: 'Family (4)', size: '44 m²', img: '/images/room-family.jpg', desc: 'Spacious family chalet with garden terrace in Kalabo Town.', amenities: ['Sleeps 4', 'Garden Terrace', 'Free Breakfast'] }
    ]
  }
};
