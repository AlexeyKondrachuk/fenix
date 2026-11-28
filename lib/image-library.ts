import { authorized } from "./admin-auth";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import sharp from "sharp";

function sameUploadOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  const url = new URL(request.url);
  // Nginx sets both forwarded headers before passing requests to the internal app.
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? url.host;
  const protocol = request.headers.get("x-forwarded-proto") ?? url.protocol.slice(0, -1);
  if ((protocol !== "http" && protocol !== "https") || /[\s,/\\@?#]/.test(host)) return false;
  return origin === URL.parse(`${protocol}://${host}`)?.origin;
}

export async function uploadLibraryImage(request: Request, directory: string) {
  if (!await authorized()) return Response.json({ error: "Войдите в админку." }, { status: 401 });
  if (!sameUploadOrigin(request)) return Response.json({ error: "Недопустимый запрос." }, { status: 403 });
  const limit = 12 * 1024 * 1024;
  if (Number(request.headers.get("content-length")) > limit) return Response.json({ error: "Максимальный размер фото — 10 МБ." }, { status: 413 });
  try {
    const reader = request.body?.getReader();
    if (!reader) return Response.json({ error: "Выберите фото." }, { status: 400 });
    const chunks: Uint8Array[] = []; let size = 0;
    while (true) { const { done, value } = await reader.read(); if (done) break; size += value.length;
      if (size > limit) { await reader.cancel(); return Response.json({ error: "Максимальный размер фото — 10 МБ." }, { status: 413 }); } chunks.push(value); }
    const form = await new Request(request.url, { method: "POST", headers: { "content-type": request.headers.get("content-type") || "" }, body: Buffer.concat(chunks) }).formData();
    const file = form.get("image");
    if (!(file instanceof File) || !file.size || file.size > 10 * 1024 * 1024) return Response.json({ error: "Выберите изображение до 10 МБ." }, { status: 400 });
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 40_000_000 });
    const metadata = await image.metadata();
    if (!metadata.format || !["jpeg", "png", "webp"].includes(metadata.format)) return Response.json({ error: "Поддерживаются JPG, PNG и WebP." }, { status: 400 });
    const output = await image.rotate().resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true }).flatten({ background: "#ffffff" }).jpeg({ quality: 92 }).toBuffer();
    await mkdir(directory, { recursive: true });
    const fileName = `${randomUUID()}.jpg`;
    await writeFile(join(directory, fileName), output, { flag: "wx" });
    return Response.json({ file: fileName });
  } catch { return Response.json({ error: "Не удалось загрузить фото. Проверьте формат и повторите попытку." }, { status: 400 }); }
}
export async function serveLibraryImage(directory: string, file: string, allowed: RegExp) {
  if (!allowed.test(file)) return new Response(null, { status: 404 });
  const data = await readFile(join(directory, file)).catch(() => null);
  return data ? new Response(data, { headers: { "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=31536000, immutable" } }) : new Response(null, { status: 404 });
}
