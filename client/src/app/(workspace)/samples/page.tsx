import { SamplesManager } from "@/components/SamplesManager";
import { backendApi } from "@/lib/server-api";

export default async function SamplesPage() {
  return <SamplesManager samples={await backendApi.listSamples()} />;
}
