/**
 * Basic auth middleware — gates the entire site behind a password prompt.
 *
 * Set PREVIEW_USER and PREVIEW_PASSWORD env vars in Vercel to enable.
 * Delete this file (or unset the env vars) to make the site public.
 *
 * Runs on every route except static assets and internal Next.js paths.
 */
import { NextResponse, type NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const user = process.env.PREVIEW_USER;
  const password = process.env.PREVIEW_PASSWORD;

  // If env vars aren't set, allow all traffic (site is public).
  if (!user || !password) {
    return NextResponse.next();
  }

  const auth = req.headers.get("authorization");

  if (auth) {
    const [scheme, encoded] = auth.split(" ");
    if (scheme === "Basic" && encoded) {
      const decoded = Buffer.from(encoded, "base64").toString();
      const [inputUser, inputPass] = decoded.split(":");
      if (inputUser === user && inputPass === password) {
        return NextResponse.next();
      }
    }
  }

  return new NextResponse("Authentication required", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Preview"',
    },
  });
}

export const config = {
  matcher: [
    // Run on everything except static files, images, and API routes that don't need gating.
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
