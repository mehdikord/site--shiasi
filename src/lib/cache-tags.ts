/** Cache tags for public data (`use cache` + cacheTag) invalidated by admin writes. */
export const TAGS = {
  courses: "courses",
  articles: "articles",
  services: "services",
  testimonials: "testimonials",
  about: "about",
  settings: "settings",
  media: "media",
} as const;
