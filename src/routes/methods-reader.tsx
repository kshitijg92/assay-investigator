import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/methods-reader")({
  beforeLoad: ({ location }) => {
    throw redirect({ href: `/methods-reader/index.html${location.searchStr}${location.hash ? `#${location.hash}` : ""}`, reloadDocument: true, replace: true });
  },
});
