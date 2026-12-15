// Порядок важливий: Edge та Opera містять у User-Agent ще й "Chrome", а Chrome — "Safari"
const BROWSERS: [RegExp, string][] = [
  [/Edg(e|A|iOS)?\//, "Microsoft Edge"],
  [/OPR\/|Opera/, "Opera"],
  [/SamsungBrowser\//, "Samsung Internet"],
  [/Firefox\/|FxiOS\//, "Firefox"],
  [/Chrome\/|CriOS\//, "Chrome"],
  [/Safari\//, "Safari"],
];

// Android містить "Linux", а iPhone та iPad — "Mac OS X"
const SYSTEMS: [RegExp, string][] = [
  [/iPhone|iPod/, "iPhone"],
  [/iPad/, "iPad"],
  [/Android/, "Android"],
  [/Windows/, "Windows"],
  [/Macintosh|Mac OS X/, "macOS"],
  [/CrOS/, "ChromeOS"],
  [/Linux/, "Linux"],
];

const findName = (userAgent: string, rules: [RegExp, string][]) =>
  rules.find(([pattern]) => pattern.test(userAgent))?.[1];

export function getDeviceName(userAgent: string): string {
  const parts = [findName(userAgent, BROWSERS), findName(userAgent, SYSTEMS)].filter(Boolean);
  return parts.join(", ") || "Невідомий пристрій";
}
