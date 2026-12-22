import { home } from "@/site.config";

/** Titles and descriptions of the fixed pages: metadata, share images, sitemap. */
export const pages = {
  "/work": {
    label: "Work",
    title: "Work",
    description:
      "Products I built and run, WealthDash, PlanFlip and Fake News Detector, and client work described without names.",
  },
  "/blog": {
    label: "Notes",
    title: "Notes",
    description:
      "Personal notes on code, AI, coffee, places and life by Bogdan Mihalca, full-stack product engineer.",
  },
  "/about": {
    label: "About",
    title: "About",
    description: `Who Bogdan Mihalca is: a full-stack product engineer in ${home.city}, shipping since 2021, who used to teach kids to code.`,
  },
  "/contact": {
    label: "Contact",
    title: "Contact",
    description:
      "Hiring, or have a project in mind? Write to Bogdan Mihalca by email or with the contact form.",
  },
  "/legal/tos": {
    label: "Legal",
    title: "Terms of Service",
    description: "The terms for using bogdanmihalca.com.",
  },
  "/legal/privacy": {
    label: "Legal",
    title: "Privacy Policy",
    description: "What bogdanmihalca.com collects, why, and your rights.",
  },
  "/legal/cookies": {
    label: "Legal",
    title: "Cookie Policy",
    description: "The few cookies bogdanmihalca.com uses and what they do.",
  },
  "/legal/data-deletion": {
    label: "Legal",
    title: "Data Deletion Policy",
    description: "How to have your data removed from bogdanmihalca.com.",
  },
} as const;

export type PagePath = keyof typeof pages;
