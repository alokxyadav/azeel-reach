import { json } from "@/lib/serverAuth";
import { loadDirectory } from "@/lib/loadDirectory";

export const dynamic = "force-dynamic";

export async function GET() { return json(await loadDirectory()); }
