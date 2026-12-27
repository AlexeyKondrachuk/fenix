export function hasSameAdminOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  const url = new URL(request.url);
  // Nginx overwrites these forwarded headers before proxying to the internal app.
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? url.host;
  const protocol = request.headers.get("x-forwarded-proto") ?? url.protocol.slice(0, -1);
  if ((protocol !== "http" && protocol !== "https") || /[\s,/\\@?#]/.test(host)) return false;
  return origin === URL.parse(`${protocol}://${host}`)?.origin;
}
