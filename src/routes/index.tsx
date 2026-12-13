import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Assay Investigator · Private editorial preview" },
      { name: "description", content: "Two original illustrated research investigations." },
      { name: "robots", content: "noindex,nofollow" },
      { property: "og:title", content: "Assay Investigator · Private editorial preview" },
      { property: "og:description", content: "Two original illustrated research investigations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ href: "/methods-reader/index.html", reloadDocument: true, replace: true });
  },
});
