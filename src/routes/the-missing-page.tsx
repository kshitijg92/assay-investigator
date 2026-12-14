import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/the-missing-page")({
  beforeLoad: ({ location }) => {
    throw redirect({ href: `/the-missing-page/index.html${location.searchStr}${location.hash ? `#${location.hash}` : ""}`, reloadDocument: true, replace: true });
  },
});
