import { type NextRequest, NextResponse } from "next/server";

function prefersRussian(acceptLanguage: string | null) {
  let language = "";
  let bestWeight = 0;

  for (const entry of (acceptLanguage ?? "").split(",")) {
    const [tag, ...parameters] = entry.trim().toLowerCase().split(";");
    const quality = parameters
      .map((parameter) => parameter.trim())
      .find((parameter) => parameter.startsWith("q="));
    const weight = quality === undefined ? 1 : Number(quality.slice(2));
    if (tag && weight > bestWeight && weight <= 1) {
      language = tag.split("-")[0];
      bestWeight = weight;
    }
  }

  return language === "ru";
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const match = /^\/(en|ru)(?=\/|$)/.exec(pathname);
  const explicitLocale = match?.[1];
  const pagePath = match ? pathname.slice(match[0].length) || "/" : pathname;
  const preference = request.cookies.get("portfolio-language")?.value;
  const detectedRussian =
    request.headers.get("x-vercel-ip-country") === "RU" ||
    prefersRussian(request.headers.get("accept-language"));
  const locale =
    explicitLocale ??
    (preference === "ru" || preference === "en"
      ? preference
      : detectedRussian
        ? "ru"
        : "en");
  const hasRussianTranslation =
    pagePath === "/" ||
    pagePath === "/thinking" ||
    pagePath === "/thinking/knowledge-base" ||
    pagePath === "/thinking/articles" ||
    pagePath === "/thinking/edge-case-inc" ||
    pagePath === "/thinking/edge-case-inc/websocket-duplicate-events" ||
    pagePath === "/about" ||
    pagePath === "/digital-city" ||
    pagePath === "/contact" ||
    pagePath === "/work" ||
    pagePath === "/work/cpa-platform" ||
    pagePath === "/work/reliable-kanban" ||
    pagePath === "/work/frontend-engineering-wiki" ||
    pagePath === "/work/polaris" ||
    pagePath === "/work/wikimasters";

  if (!explicitLocale && locale === "ru" && hasRussianTranslation) {
    const destination = request.nextUrl.clone();
    destination.pathname = pagePath === "/" ? "/ru" : `/ru${pagePath}`;
    const response = NextResponse.redirect(destination);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  const headers = new Headers(request.headers);
  headers.set(
    "x-portfolio-locale",
    explicitLocale === "ru" && hasRussianTranslation ? "ru" : "en",
  );
  headers.set("x-portfolio-preference", locale);

  const destination = request.nextUrl.clone();
  destination.pathname = pagePath;
  const response =
    explicitLocale && !hasRussianTranslation && pagePath !== "/"
      ? NextResponse.rewrite(destination, { request: { headers } })
      : NextResponse.next({ request: { headers } });

  if (explicitLocale && request.headers.get("sec-fetch-mode") === "navigate") {
    response.cookies.set("portfolio-language", locale, {
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/|.*\\.).*)"],
};
