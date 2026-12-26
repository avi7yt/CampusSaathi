/**
 * Google refuses to log in inside the small browsers of Instagram, Facebook and
 * other apps. This guesses from the browser's own description if we are in one.
 */
export function findInAppBrowser(userAgent: string): "android" | "other" | null {
  const isInApp =
    /Instagram|FBAN|FBAV|FB_IAB|Snapchat|LinkedInApp|Twitter|Line\/|MicroMessenger/.test(
      userAgent,
    ) ||
    // Android marks these browsers with "wv".
    /; wv\)/.test(userAgent) ||
    // On an iPhone, every real browser says "Safari" and these do not.
    (/iPhone|iPad|iPod/.test(userAgent) && !/Safari/.test(userAgent));

  if (!isInApp) return null;
  return /Android/.test(userAgent) ? "android" : "other";
}
