export type FeedbackTag =
  | "Composition"
  | "Lighting"
  | "Storytelling"
  | "Color & Tone"
  | "Framing";

export type GalleryCategory =
  | "Street"
  | "Architecture"
  | "Nature"
  | "Night"
  | "Portrait"
  | "Minimal";

export interface ExifSpecs {
  camera: string;
  lens: string;
  aperture: string;
  shutter: string;
  iso: string;
}

export interface PhotoBase {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  photographer: string;
  location: string;
  tags: string[];
  exif: ExifSpecs;
}

export interface PhotoEntry extends PhotoBase {
  editionNumber: number;
  daysAgo: number;
  tabLabel: string;
  badgeLabel: string;
  formattedDate: string;
}

export interface FeedbackItem {
  id: string;
  photoId: string;
  author: string;
  role: string;
  rating: number;
  tag: FeedbackTag;
  comment: string;
  createdAt: string;
  isUserSubmitted?: boolean;
}

export interface GallerySubmission {
  id: string;
  title: string;
  photographer: string;
  role: string;
  location: string;
  category: GalleryCategory;
  imageUrl: string;
  submittedAt: string;
  votes: number;
  isUserSubmitted?: boolean;
}
