import { serveLibraryImage } from "../../../../lib/image-library";
import { servicePhoto } from "../../../../lib/service-content";
import { serviceImageDirectory } from "../../../../lib/service-storage";

export const runtime = "nodejs";
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  return serveLibraryImage(serviceImageDirectory, (await params).file, servicePhoto);
}
