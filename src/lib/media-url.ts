export function getOptimizedImageUrl(url: string, width = 900): string {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.includes("imagekit.io")) {
      return url;
    }
    const existingTr = parsed.searchParams.get("tr");
    const widthTransform = `w-${width},q-80,f-auto`;
    if (existingTr) {
      if (!existingTr.includes("w-")) {
        parsed.searchParams.set("tr", `${existingTr},${widthTransform}`);
      }
    } else {
      parsed.searchParams.set("tr", widthTransform);
    }
    return parsed.toString();
  } catch {
    return url;
  }
}
