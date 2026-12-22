import { brand } from "@/config/brand";
import { securityTxt } from "@/lib/security/security-txt";

export const dynamic = "force-dynamic";

export function GET() {
  const body = securityTxt(brand.email, new Date());
  return new Response(body ?? "", {
    status: body ? 200 : 404,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
