import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/comic-v2")({
  beforeLoad: ({ location }) => {
    throw redirect({ href: `/comic-v2/index.html${location.searchStr}${location.hash ? `#${location.hash}` : ""}`, reloadDocument: true, replace: true });
  },
});