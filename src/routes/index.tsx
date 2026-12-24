import { createFileRoute } from "@tanstack/react-router";
import { Console } from "@/components/qbus/console";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <Console />;
}
