/**
 * Parse TikTok / Instagram share links into platform metadata.
 * Short TikTok links (vt.tiktok.com / vm.tiktok.com) are expanded asynchronously.
 */

function toUrl(rawUrl = "") {
  const input = String(rawUrl || "").trim();
  if (!input) return null;
  try {
    return new URL(input.startsWith("http") ? input : `https://${input}`);
  } catch {
    return null;
  }
}

function isTikTokHost(host) {
  return host === "tiktok.com" || host.endsWith(".tiktok.com");
}

function isTikTokShortHost(host) {
  return (
    host === "vt.tiktok.com" ||
    host === "vm.tiktok.com" ||
    host === "www.vt.tiktok.com" ||
    host === "www.vm.tiktok.com"
  );
}

function parseTikTokPath(path, fallbackUrl) {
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
    url: fallbackUrl,
    needsResolve: true,
  };
}

export function parseSocialVideoUrl(rawUrl = "") {
  const url = toUrl(rawUrl);
  if (!url) return null;

  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  const path = url.pathname;

  if (isTikTokShortHost(host) || host === "tiktok.com" || host.endsWith(".tiktok.com")) {
    if (isTikTokShortHost(host) || path.startsWith("/t/")) {
      return {
        platform: "tiktok",
        videoId: "",
        url: url.toString(),
        needsResolve: true,
      };
    }
    return parseTikTokPath(path, url.toString());
  }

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

function extractTikTokIdFromText(text = "") {
  const raw = String(text || "");
  return (
    raw.match(/\/video\/(\d{8,})/)?.[1] ||
    raw.match(/data-video-id=["'](\d{8,})/)?.[1] ||
    raw.match(/"embed_product_id"\s*:\s*"?(\d{8,})"?/)?.[1] ||
    raw.match(/"aweme_id"\s*:\s*"?(\d{8,})"?/)?.[1] ||
    ""
  );
}

async function resolveTikTokViaOEmbed(shortUrl) {
  const response = await fetch(
    `https://www.tiktok.com/oembed?url=${encodeURIComponent(shortUrl)}`,
  );
  if (!response.ok) return null;
  const data = await response.json();
  const videoId =
    String(data?.embed_product_id || "") ||
    extractTikTokIdFromText(data?.html) ||
    extractTikTokIdFromText(JSON.stringify(data));
  if (!videoId) return null;

  const author =
    data?.author_unique_id ||
    String(data?.author_url || "").match(/tiktok\.com\/@([^/?#]+)/)?.[1] ||
    "";

  return {
    platform: "tiktok",
    videoId,
    url: author
      ? `https://www.tiktok.com/@${author}/video/${videoId}`
      : `https://www.tiktok.com/video/${videoId}`,
    thumbnail: data?.thumbnail_url ? String(data.thumbnail_url) : "",
  };
}

async function resolveTikTokViaProxy(shortUrl) {
  const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(shortUrl)}`;
  const response = await fetch(proxyUrl);
  if (!response.ok) return null;
  const payload = await response.json();
  const contents = String(payload?.contents || "");
  const videoId = extractTikTokIdFromText(contents);
  if (!videoId) return null;
  const fullPath =
    contents.match(/tiktok\.com\/(@[^/"'\s]+\/video\/\d+)/)?.[1] ||
    `video/${videoId}`;
  return {
    platform: "tiktok",
    videoId,
    url: `https://www.tiktok.com/${fullPath.replace(/^\//, "")}`,
  };
}

/**
 * Resolve short TikTok links (vt/vm) into a full /@user/video/ID URL.
 */
export async function resolveSocialVideoUrl(rawUrl = "") {
  const parsed = parseSocialVideoUrl(rawUrl);
  if (!parsed) return null;
  if (parsed.videoId) return parsed;
  if (parsed.error && !parsed.needsResolve) return parsed;

  if (parsed.platform === "tiktok" && parsed.needsResolve) {
    try {
      const viaOEmbed = await resolveTikTokViaOEmbed(parsed.url);
      if (viaOEmbed?.videoId) return viaOEmbed;
    } catch {
      // try proxy next
    }

    try {
      const viaProxy = await resolveTikTokViaProxy(parsed.url);
      if (viaProxy?.videoId) return viaProxy;
    } catch {
      // fall through
    }

    return {
      ...parsed,
      error:
        "Could not open that short TikTok link. Open it in TikTok, then copy the full tiktok.com/@user/video/… link.",
    };
  }

  return parsed;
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
  if (parsed.thumbnail) return parsed.thumbnail;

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

// Keep host helper available for tests / debugging
export { isTikTokHost };
