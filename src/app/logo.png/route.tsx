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
        background: brand.colors.accent,
        color: brand.colors.ink,
        fontFamily: "Archivo, ArchivoExt",
        fontWeight: 900,
        fontSize: brand.shortName.length > 2 ? 224 : 320,
        letterSpacing: -8,
      }}
    >
      {brand.shortName}
    </div>,
    { width: 512, height: 512, fonts: await ogFonts() },
  );
}
