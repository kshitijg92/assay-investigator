import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/assay-lab")({
  beforeLoad: ({ location }) => {
    throw redirect({ href: `/assay-lab/index.html${location.searchStr}${location.hash ? `#${location.hash}` : ""}`, reloadDocument: true, replace: true });
  },
});
