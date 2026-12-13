import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/lab-comic")({
  beforeLoad: ({ location }) => {
    throw redirect({ href: `/lab-comic/index.html${location.searchStr}${location.hash ? `#${location.hash}` : ""}`, reloadDocument: true, replace: true });
  },
});