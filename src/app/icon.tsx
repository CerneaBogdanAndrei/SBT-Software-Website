import { ImageResponse } from "next/og";
import { brand } from "@/config/brand";
import { ogFonts } from "@/lib/seo/og-fonts";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default async function BrandIcon() {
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
        fontSize: 50,
        borderRadius: 14,
      }}
    >
      {brand.shortName.charAt(0)}
      <div style={{ width: 7, height: 38, marginLeft: 4, background: brand.colors.mark }} />
    </div>,
    { ...size, fonts: await ogFonts() },
  );
}
