import { type NextRequest, NextResponse } from "next/server";

/** "/" vai para /pt ou /en conforme o idioma do navegador. */
export function middleware(req: NextRequest) {
  const accept = req.headers.get("accept-language") ?? "";
  const lang = /^\s*pt\b/i.test(accept) ? "pt" : "en";
  return NextResponse.redirect(new URL(`/${lang}`, req.url));
}

export const config = { matcher: ["/"] };
