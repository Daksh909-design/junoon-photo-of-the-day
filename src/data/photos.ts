import {
  FeedbackItem,
  FeedbackTag,
  PhotoBase,
  PhotoEntry,
} from "@/types/photography";

export const FEEDBACK_TAGS: FeedbackTag[] = [
  "Composition",
  "Lighting",
  "Storytelling",
  "Color & Tone",
  "Framing",
];

// Reference anchor so Edition #142 lands on 30 Dec 2026 and advances by +1 each day.
const EDITION_ANCHOR_UTC = Date.UTC(2026, 11, 30);
const EDITION_ANCHOR_NUMBER = 142;

const BASE_PHOTOS: PhotoBase[] = [
  {
    id: "golden-hour-archways",
    title: "Golden Hour Archways",
    description:
      "Late-afternoon sun cuts diagonally across the red-brick colonnade, turning quiet campus geometry into repeating bands of amber light and deep shadow just before dusk.",
    imageUrl: "/photos/golden-hour-archways.jpg",
    imageAlt:
      "Warm late-afternoon sunlight casting long geometric shadows across a brick and concrete campus colonnade",
    photographer: "Junoon Collective",
    location: "Academic Block Colonnade, NSUT",
    tags: ["Architecture", "Golden Hour", "Shadows"],
    exif: {
      camera: "Sony A7 III",
      lens: "35mm f/1.8",
      aperture: "f/4.0",
      shutter: "1/640s",
      iso: "100",
    },
  },
  {
    id: "monsoon-reflections",
    title: "Monsoon Reflections",
    description:
      "Moments after a sudden evening downpour, wet asphalt becomes a dark mirror—splitting amber streetlamps and emerald signals behind a lone cyclist heading home.",
    imageUrl: "/photos/monsoon-reflections.jpg",
    imageAlt:
      "Moody post-rain street at dusk with amber and green lights reflecting off wet asphalt puddles behind a cyclist silhouette",
    photographer: "Junoon Collective",
    location: "Dwarka Sector 3 Avenue, New Delhi",
    tags: ["Street", "Reflections", "Night"],
    exif: {
      camera: "Fujifilm X-T4",
      lens: "23mm f/1.4",
      aperture: "f/2.0",
      shutter: "1/160s",
      iso: "800",
    },
  },
  {
    id: "stillness-at-dawn",
    title: "Stillness at Dawn",
    description:
      "Soft winter mist clings to the canopy as first light rises behind the pavilion dome, reducing the entire frame to quiet silhouettes and pale gold atmosphere.",
    imageUrl: "/photos/stillness-at-dawn.jpg",
    imageAlt:
      "Minimalist misty sunrise with silhouettes of trees and a classical domed pavilion against pale golden haze",
    photographer: "Junoon Collective",
    location: "Central Lawns, New Delhi",
    tags: ["Minimal", "Dawn", "Atmosphere"],
    exif: {
      camera: "Canon EOS R6",
      lens: "50mm f/1.8",
      aperture: "f/5.6",
      shutter: "1/400s",
      iso: "200",
    },
  },
];

export const INITIAL_FEEDBACK: FeedbackItem[] = [
  {
    id: "seed-1",
    photoId: "golden-hour-archways",
    author: "Riya Verma",
    role: "2nd Year • ECE",
    rating: 5,
    tag: "Lighting",
    comment:
      "The way the late shadows rhythmically slice across the arches gives such a strong sense of depth. Exposing for the highlights kept the brick texture intact.",
    createdAt: "2 hours ago",
  },
  {
    id: "seed-2",
    photoId: "golden-hour-archways",
    author: "Kabir Malhotra",
    role: "3rd Year • CSE",
    rating: 5,
    tag: "Composition",
    comment:
      "Classic leading lines done right. Standing slightly off-center lets the eye travel all the way down the walkway.",
    createdAt: "5 hours ago",
  },
  {
    id: "seed-3",
    photoId: "monsoon-reflections",
    author: "Ananya Singh",
    role: "2nd Year • IT",
    rating: 5,
    tag: "Color & Tone",
    comment:
      "That subtle emerald hint against the warm streetlamps is pure cinema. The cyclist silhouette anchors the whole frame.",
    createdAt: "Featured note",
  },
  {
    id: "seed-4",
    photoId: "stillness-at-dawn",
    author: "Devansh Gupta",
    role: "Alumni • Junoon",
    rating: 5,
    tag: "Storytelling",
    comment:
      "So much breathing room in the negative space—it actually feels quiet just looking at it.",
    createdAt: "Archive note",
  },
];

function getUtcDayNumber(date: Date): number {
  const utcMidnight = Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
  return Math.floor((utcMidnight - EDITION_ANCHOR_UTC) / (1000 * 60 * 60 * 24));
}

function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/**
 * Builds the ordered list of daily editions strictly relative to `today`.
 * Index 0 is ALWAYS Today with the highest edition number (e.g. #142),
 * index 1 is Yesterday (#141), and index 2 is 2 days ago (#140).
 * No future edition number can ever appear after Today.
 */
export function getDailyEditions(today: Date = new Date()): PhotoEntry[] {
  const dayOffset = getUtcDayNumber(today);
  const todayEdition = EDITION_ANCHOR_NUMBER + dayOffset;
  const total = BASE_PHOTOS.length;
  const todayPhotoIndex = ((dayOffset % total) + total) % total;

  return Array.from({ length: total }, (_, daysAgo) => {
    const photoIndex = (todayPhotoIndex - daysAgo + total) % total;
    const base = BASE_PHOTOS[photoIndex];
    const editionNumber = todayEdition - daysAgo;

    const editionDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - daysAgo
    );
    const formattedDate = formatShortDate(editionDate);

    const tabLabel =
      daysAgo === 0
        ? `Today`
        : daysAgo === 1
          ? `Yesterday`
          : `#${editionNumber}`;

    const badgeLabel =
      daysAgo === 0
        ? "Today's Feature"
        : daysAgo === 1
          ? "Yesterday's Feature"
          : `${formattedDate} Archive`;

    return {
      ...base,
      editionNumber,
      daysAgo,
      tabLabel,
      badgeLabel,
      formattedDate,
    };
  });
}
