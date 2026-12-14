import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "The Assay Investigator" },
      { name: "description", content: "What does a model actually learn when you teach it to investigate?" },
      { name: "robots", content: "noindex,nofollow" },
      { property: "og:title", content: "The Assay Investigator" },
      { property: "og:description", content: "What does a model actually learn when you teach it to investigate?" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  beforeLoad: ({ location }) => {
    throw redirect({ href: `/home.html${location.searchStr}${location.hash ? `#${location.hash}` : ""}`, reloadDocument: true, replace: true });
  },
});
