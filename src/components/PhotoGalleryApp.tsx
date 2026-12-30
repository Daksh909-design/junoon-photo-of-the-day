"use client";

import React, { useState } from "react";
import { FeedbackSection } from "@/components/FeedbackSection";
import { Footer } from "@/components/Footer";
import { GallerySection } from "@/components/GallerySection";
import { AppView, Navbar } from "@/components/Navbar";
import { PhotoOfTheDay } from "@/components/PhotoOfTheDay";
import { PhotoEntry } from "@/types/photography";

interface PhotoGalleryAppProps {
  editions: PhotoEntry[];
  todayLabel: string;
}

export function PhotoGalleryApp({
  editions,
  todayLabel,
}: PhotoGalleryAppProps) {
  const [activeView, setActiveView] = useState<AppView>("featured");
  // Index 0 is ALWAYS Today (the highest edition number).
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const currentPhoto = editions[activeIndex];
  const nextEditionNumber = editions[0].editionNumber + 1;

  const handleLogoClick = () => {
    setActiveView("featured");
    setActiveIndex(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleNavigateView = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLeaveFeedbackClick = () => {
    setActiveView("featured");
    window.setTimeout(() => {
      const section = document.getElementById("feedback");
      if (section) {
        section.scrollIntoView({ behavior: "smooth" });
      }
      window.setTimeout(() => {
        const nameInput = document.getElementById("visitor-name");
        if (nameInput) {
          nameInput.focus({ preventScroll: true });
        }
      }, 350);
    }, 60);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        todayLabel={todayLabel}
        activeView={activeView}
        onLogoClick={handleLogoClick}
        onNavigateView={handleNavigateView}
        onLeaveFeedbackClick={handleLeaveFeedbackClick}
      />

      <main className="flex-1">
        {activeView === "featured" ? (
          <>
            <PhotoOfTheDay
              editions={editions}
              activeIndex={activeIndex}
              onSelectIndex={setActiveIndex}
            />
            <FeedbackSection photo={currentPhoto} />
          </>
        ) : (
          <GallerySection nextEditionNumber={nextEditionNumber} />
        )}
      </main>

      <Footer />
    </div>
  );
}
