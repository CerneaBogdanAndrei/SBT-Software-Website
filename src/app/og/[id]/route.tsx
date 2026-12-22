import { ImageResponse } from "next/og";
import { brand } from "@/config/brand";
import { pages, type PageId } from "@/config/pages";
import { getGuides, getProjects } from "@/lib/content/collections";
import { ogFonts } from "@/lib/seo/og-fonts";

export const dynamic = "force-static";
export const dynamicParams = false;

function headlines(): Map<string, string> {
  return new Map([
    ...(Object.keys(pages) as PageId[]).map((id) => [id, pages[id].ogTitle] as const),
    ...getGuides().map((entry) => [`ghid-${entry.slug}`, entry.title] as const),
    ...getProjects().map((entry) => [`proiect-${entry.slug}`, entry.title] as const),
  ]);
}

export function generateStaticParams() {
  return [...headlines().keys()].map((id) => ({ id }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const headline = headlines().get((await params).id) ?? brand.name;
  const { accent, brand: green, ink, mark, paper } = brand.colors;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: accent,
        padding: "56px 64px 0",
        fontFamily: "Gabarito, GabaritoExt",
        fontWeight: 700,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
          background: paper,
          border: `4px solid ${ink}`,
          borderBottom: "none",
          borderRadius: "28px 28px 0 0",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            background: green,
            color: paper,
            padding: "20px 36px",
            fontSize: 38,
          }}
        >
          {brand.name}
          <div style={{ width: 7, height: 40, marginLeft: 8, background: mark }} />
        </div>
        <div
          style={{
            display: "flex",
            padding: "52px 44px",
            color: ink,
            fontSize: headline.length > 55 ? 76 : 92,
            lineHeight: 1.05,
            letterSpacing: -2,
          }}
        >
          {headline}
        </div>
      </div>
    </div>,
    { width: 1200, height: 630, fonts: await ogFonts() },
  );
}
