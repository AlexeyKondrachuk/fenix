import { uploadLibraryImage } from "../../../../../lib/image-library";
import { serviceImageDirectory } from "../../../../../lib/service-storage";

export const runtime = "nodejs";
export async function POST(request: Request) {
  return uploadLibraryImage(request, serviceImageDirectory);
}
