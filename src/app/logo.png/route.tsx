import { ImageResponse } from "next/og";
import { brand } from "@/config/brand";
import { ogFonts } from "@/lib/seo/og-fonts";

export const dynamic = "force-static";

export async function GET() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: brand.colors.brand,
        color: brand.colors.paper,
        fontFamily: "Gabarito, GabaritoExt",
        fontWeight: 700,
        fontSize: brand.shortName.length > 2 ? 210 : 300,
        letterSpacing: -8,
      }}
    >
      {brand.shortName}
      <div style={{ width: 24, height: 160, marginLeft: 20, background: brand.colors.mark }} />
    </div>,
    { width: 512, height: 512, fonts: await ogFonts() },
  );
}
