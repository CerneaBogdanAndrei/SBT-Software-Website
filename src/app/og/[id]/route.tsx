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
  const { accent, ink } = brand.colors;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: accent,
        color: ink,
        padding: 64,
        fontFamily: "Archivo, ArchivoExt",
        fontWeight: 900,
      }}
    >
      <div
        style={{
          fontSize: headline.length > 55 ? 72 : 88,
          lineHeight: 1.04,
          letterSpacing: -2,
        }}
      >
        {headline}
      </div>
      <div style={{ display: "flex", borderTop: `6px solid ${ink}`, paddingTop: 28, fontSize: 38 }}>
        <div style={{ background: ink, color: accent, padding: "10px 22px" }}>{brand.name}</div>
      </div>
    </div>,
    { width: 1200, height: 630, fonts: await ogFonts() },
  );
}
