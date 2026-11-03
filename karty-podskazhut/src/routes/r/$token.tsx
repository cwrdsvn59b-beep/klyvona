import { useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/r/$token")({
  component: MoveTokenOffPath,
});

function MoveTokenOffPath() {
  const { token } = Route.useParams();
  useEffect(() => {
    const safe = token.slice(0, 80);
    window.location.replace(`/r#${safe}`);
  }, [token]);
  return null;
}
