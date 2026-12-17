/**
 * Parse TikTok / Instagram share links into platform metadata.
 */

export function parseSocialVideoUrl(rawUrl = "") {
  const input = String(rawUrl || "").trim();
  if (!input) return null;

  let url;
  try {
    url = new URL(input.startsWith("http") ? input : `https://${input}`);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  const path = url.pathname;

  // TikTok: /@user/video/1234567890
  if (host === "tiktok.com" || host.endsWith(".tiktok.com")) {
    const match = path.match(/\/video\/(\d+)/);
    if (match?.[1]) {
      return {
        platform: "tiktok",
        videoId: match[1],
        url: `https://www.tiktok.com${path.startsWith("/") ? path : `/${path}`}`,
      };
    }
    return {
      platform: "tiktok",
      videoId: "",
      url: url.toString(),
      error:
        "Use a full TikTok video link like tiktok.com/@user/video/123… (not a short vm.tiktok.com link).",
    };
  }

  // Instagram reel / post
  if (host === "instagram.com" || host.endsWith(".instagram.com")) {
    const match = path.match(/\/(reel|reels|p)\/([A-Za-z0-9_-]+)/);
    if (match?.[2]) {
      const shortcode = match[2].replace(/\/$/, "");
      const kind = match[1] === "p" ? "p" : "reel";
      return {
        platform: "instagram",
        videoId: shortcode,
        url: `https://www.instagram.com/${kind}/${shortcode}/`,
      };
    }
    return {
      platform: "instagram",
      videoId: "",
      url: url.toString(),
      error:
        "Use a full Instagram reel/post link like instagram.com/reel/SHORTCODE/.",
    };
  }

  return {
    platform: "",
    videoId: "",
    url: url.toString(),
    error: "Only TikTok and Instagram video links are supported.",
  };
}

/** Best-effort public thumbnail URL (may still need a manual cover). */
export function socialThumbnailCandidates(parsed) {
  if (!parsed?.platform || !parsed?.videoId) return [];
  if (parsed.platform === "instagram") {
    return [
      `https://www.instagram.com/p/${parsed.videoId}/media/?size=l`,
      `https://www.instagram.com/reel/${parsed.videoId}/media/?size=l`,
    ];
  }
  return [];
}

/**
 * Try TikTok oEmbed for a real thumbnail. May fail in-browser due to CORS.
 */
export async function fetchSocialThumbnail(parsed) {
  if (!parsed?.url) return "";

  if (parsed.platform === "tiktok") {
    try {
      const response = await fetch(
        `https://www.tiktok.com/oembed?url=${encodeURIComponent(parsed.url)}`,
      );
      if (response.ok) {
        const data = await response.json();
        if (data?.thumbnail_url) return String(data.thumbnail_url);
      }
    } catch {
      // CORS / network — fall through
    }
    return "";
  }

  if (parsed.platform === "instagram") {
    const candidates = socialThumbnailCandidates(parsed);
    for (const candidate of candidates) {
      const ok = await probeImageUrl(candidate);
      if (ok) return candidate;
    }
  }

  return "";
}

function probeImageUrl(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.referrerPolicy = "no-referrer";
    const timer = setTimeout(() => resolve(false), 4000);
    img.onload = () => {
      clearTimeout(timer);
      resolve(true);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(false);
    };
    img.src = src;
  });
}
