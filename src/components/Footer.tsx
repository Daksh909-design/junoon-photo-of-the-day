import Image from "next/image";
import React from "react";

export function Footer() {
  return (
    <footer className="border-t border-border/80 bg-canvas">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <div className="flex flex-col items-center gap-2 sm:items-start">
          <Image
            src="/junoon-logo.png"
            alt="Junoon — The Photography Club of NSUT"
            width={152}
            height={39}
            className="h-7 w-auto opacity-85"
          />
          <p className="font-mono text-[11px] text-ink-muted">
            The Photography Club of NSUT • Photo of the Day
          </p>
        </div>
        <p className="font-serif text-sm italic text-ink-muted">
          &ldquo;Through the lens, beyond the frame.&rdquo;
        </p>
      </div>
    </footer>
  );
}
