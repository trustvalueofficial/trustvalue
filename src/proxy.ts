import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Case-sensitive route normalization for Linux deployments where /termsandcondition
 * differs from app/termsAndcondition/page.tsx.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/termsandcondition" || pathname === "/termsandcondition/") {
    const url = request.nextUrl.clone();
    url.pathname = "/termsAndcondition";
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/termsandcondition", "/termsandcondition/"],
};
