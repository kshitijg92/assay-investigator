import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/play")({
  beforeLoad: ({ location }) => {
    throw redirect({ href: `/play/index.html${location.searchStr}${location.hash ? `#${location.hash}` : ""}`, reloadDocument: true, replace: true });
  },
});
