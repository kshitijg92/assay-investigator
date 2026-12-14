import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/comic")({
  beforeLoad: ({ location }) => {
    throw redirect({ href: `/the-footnote/index.html${location.searchStr}${location.hash ? `#${location.hash}` : ""}`, reloadDocument: true, replace: true });
  },
});
