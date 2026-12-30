import React from "react";
import { PhotoGalleryApp } from "@/components/PhotoGalleryApp";
import { getDailyEditions } from "@/data/photos";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const editions = getDailyEditions(new Date());
  const todayLabel = editions[0].formattedDate;

  return <PhotoGalleryApp editions={editions} todayLabel={todayLabel} />;
}
