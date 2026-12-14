import { IdeasBoard } from "@/components/IdeasBoard";
import { backendApi } from "@/lib/server-api";

export default async function IdeasPage({ searchParams }: { searchParams: Promise<{ open?: string }> }) {
  const { open } = await searchParams;
  return <IdeasBoard ideas={await backendApi.listIdeas()} openId={open ?? null} />;
}
