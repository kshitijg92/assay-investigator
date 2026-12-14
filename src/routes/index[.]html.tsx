import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/index.html")({
  beforeLoad: ({ location }) => {
    throw redirect({ href: `/home.html${location.searchStr}${location.hash ? `#${location.hash}` : ""}`, reloadDocument: true, replace: true });
  },
});
