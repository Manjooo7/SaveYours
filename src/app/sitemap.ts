import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://saveyours.id"
  ).replace(/\/$/, "");
  const now = new Date();

  const routes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "", changeFrequency: "daily", priority: 1.0 },
    { path: "/tiktok-downloader", changeFrequency: "daily", priority: 0.95 },
    { path: "/instagram-downloader", changeFrequency: "daily", priority: 0.9 },
    { path: "/youtube-downloader", changeFrequency: "daily", priority: 0.9 },
    {
      path: "/whatsapp-channel-downloader",
      changeFrequency: "weekly",
      priority: 0.85,
    },
    { path: "/terms", changeFrequency: "monthly", priority: 0.3 },
    { path: "/privacy", changeFrequency: "monthly", priority: 0.3 },
    { path: "/dmca", changeFrequency: "monthly", priority: 0.3 },
  ];

  return routes.map((r) => ({
    url: `${baseUrl}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
