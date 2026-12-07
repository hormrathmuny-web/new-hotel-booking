// Replace these sample values with the hotel's approved venue packages and rates.
export const hallVenues = [
  { id: "grand-hall", name: "Grand Celebration Hall", description: "A light-filled ballroom for weddings and large celebrations.", capacity: 260, hourlyRate: 180, image: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=85" },
  { id: "conference-hall", name: "Conference Hall", description: "A flexible setting for conferences, launches and company events.", capacity: 140, hourlyRate: 125, image: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=85" },
  { id: "meeting-room", name: "Garden Meeting Room", description: "A private, comfortable room for focused meetings and workshops.", capacity: 36, hourlyRate: 65, image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85" },
];

export const hallEventTypes = ["Wedding", "Conference", "Meeting", "Birthday or celebration", "Family gathering", "Other"];
export const hallSeating = ["Banquet rounds", "Theatre", "Classroom", "U-shape", "Boardroom", "Reception standing"];
export const hallEquipment = [
  { id: "projector", name: "Projector and screen", price: 35 },
  { id: "sound", name: "Sound system and microphones", price: 55 },
  { id: "stage", name: "Stage and lectern", price: 70 },
  { id: "lighting", name: "Event lighting", price: 45 },
];
export const hallCatering = [
  { id: "none", name: "No catering", pricePerGuest: 0 },
  { id: "refreshments", name: "Coffee, tea and refreshments", pricePerGuest: 12 },
  { id: "lunch", name: "Set lunch menu", pricePerGuest: 28 },
  { id: "dinner", name: "Three-course dinner", pricePerGuest: 48 },
];
export const hallPackages = [
  { id: "custom", name: "Build my own", price: 0 },
  { id: "meeting", name: "Half-day meeting package", price: 95 },
  { id: "celebration", name: "Celebration setup package", price: 220 },
];
export const hallDepositPercent = 25;
