import { Shell } from "@/components/Shell";
import { backendApi } from "@/lib/server-api";

export const dynamic = "force-dynamic";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const initialCounts = await backendApi.getCounts();
  return <Shell initialCounts={initialCounts}>{children}</Shell>;
}
