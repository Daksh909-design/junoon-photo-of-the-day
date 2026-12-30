import { NextRequest, NextResponse } from "next/server";
import { getDailyEditions } from "@/data/photos";

export async function GET(request: NextRequest) {
  const editions = getDailyEditions(new Date());
  const indexParam = request.nextUrl.searchParams.get("index");
  const parsedIndex = indexParam !== null ? Number.parseInt(indexParam, 10) : NaN;

  const selectedIndex =
    !Number.isNaN(parsedIndex) &&
    parsedIndex >= 0 &&
    parsedIndex < editions.length
      ? parsedIndex
      : 0;

  return NextResponse.json({
    date: new Date().toISOString(),
    selectedIndex,
    photo: editions[selectedIndex],
    totalEditions: editions.length,
    editions,
  });
}
