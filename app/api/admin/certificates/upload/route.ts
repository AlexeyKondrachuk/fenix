import { certificateDirectory } from "../../../../../lib/certificates";
import { uploadLibraryImage } from "../../../../../lib/image-library";

export const runtime = "nodejs";

export async function POST(request: Request) {
  return uploadLibraryImage(request, certificateDirectory);
}
