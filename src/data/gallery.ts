import { GalleryCategory, GallerySubmission } from "@/types/photography";

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  "Street",
  "Architecture",
  "Nature",
  "Night",
  "Portrait",
  "Minimal",
];

export const INITIAL_GALLERY_SUBMISSIONS: GallerySubmission[] = [
  {
    id: "entry-seed-1",
    title: "Wet Asphalt Echoes",
    photographer: "Aarav Sharma",
    role: "1st Year • CSE",
    location: "Dwarka Sector 3, New Delhi",
    category: "Night",
    imageUrl: "/photos/monsoon-reflections.jpg",
    submittedAt: "2 hours ago",
    votes: 14,
  },
  {
    id: "entry-seed-2",
    title: "Colonnade Geometry",
    photographer: "Meera Nair",
    role: "2nd Year • ECE",
    location: "Academic Block, NSUT",
    category: "Architecture",
    imageUrl: "/photos/golden-hour-archways.jpg",
    submittedAt: "4 hours ago",
    votes: 11,
  },
  {
    id: "entry-seed-3",
    title: "First Light Mist",
    photographer: "Rohan Kapoor",
    role: "1st Year • IT",
    location: "Central Lawns, New Delhi",
    category: "Minimal",
    imageUrl: "/photos/stillness-at-dawn.jpg",
    submittedAt: "6 hours ago",
    votes: 9,
  },
];
