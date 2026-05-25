export function getAppOrigin() {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }

  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

export function getPostShareUrl(postId: number) {
  return `${getAppOrigin()}/dashboard?post=${postId}`;
}

export async function copyPostLink(postId: number) {
  const url = getPostShareUrl(postId);
  await navigator.clipboard.writeText(url);
  return url;
}
