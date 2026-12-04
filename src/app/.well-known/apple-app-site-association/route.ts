import { documentoAasa } from "@/lib/aasa";

export const dynamic = "force-dynamic";

export async function GET() {
  return new Response(JSON.stringify(documentoAasa()), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=300",
    },
  });
}
