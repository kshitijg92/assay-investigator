import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/notebook")({
  beforeLoad: ({ location }) => {
    throw redirect({ href: `/notebook/index.html${location.searchStr}${location.hash ? `#${location.hash}` : ""}`, reloadDocument: true, replace: true });
  },
});
