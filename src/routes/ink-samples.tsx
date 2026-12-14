import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/ink-samples")({
  beforeLoad: ({ location }) => {
    throw redirect({ href: `/ink-samples/index.html${location.searchStr}${location.hash ? `#${location.hash}` : ""}`, reloadDocument: true, replace: true });
  },
});
