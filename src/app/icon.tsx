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
        background: brand.colors.accent,
        color: brand.colors.ink,
        fontFamily: "Archivo, ArchivoExt",
        fontWeight: 900,
        fontSize: brand.shortName.length > 2 ? 28 : 40,
        letterSpacing: -1,
      }}
    >
      {brand.shortName}
    </div>,
    { ...size, fonts: await ogFonts() },
  );
}
