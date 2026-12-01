import { createFileRoute, redirect } from "@tanstack/react-router";

/**
 * The vocabulary screen grew into the dictionary (topics, A–Z, one page per
 * word). Old links and the study plan keep working through this redirect.
 */
export const Route = createFileRoute("/vocabulary")({
  beforeLoad: () => {
    throw redirect({ to: "/dictionary" });
  },
});
