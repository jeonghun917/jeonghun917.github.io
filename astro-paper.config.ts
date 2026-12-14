import { defineAstroPaperConfig } from "./src/types/config";

export default defineAstroPaperConfig({
  site: {
    url: "https://jeonghun917.github.io/",
    title: "Jeonghun Mun",
    description:
      "Notes on bugs found in other people's software, and how they were handled.",
    author: "Jeonghun Mun",
    profile: "https://github.com/jeonghun917",
    ogImage: "default-og.jpg",
    lang: "en",
    timezone: "Asia/Seoul",
    dir: "ltr",
  },
  posts: {
    perPage: 6,
    perIndex: 6,
  },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: true,
    showArchives: true,
    showBackButton: true,
    editPost: {
      enabled: false,
    },
    search: "pagefind",
    toc: true,
  },
  socials: [
    { name: "github", url: "https://github.com/jeonghun917" },
    { name: "x", url: "https://x.com/jeonghun917" },
    {
      name: "linkedin",
      url: "https://www.linkedin.com/in/jeonghun-mun-203591448/",
    },
  ],
  shareLinks: [
    { name: "x", url: "https://x.com/intent/post?url=" },
    { name: "mail", url: "mailto:?subject=See%20this%20post&body=" },
  ],
});
