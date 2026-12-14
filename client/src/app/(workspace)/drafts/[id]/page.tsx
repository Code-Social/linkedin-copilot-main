import { notFound } from "next/navigation";
import { DraftEditor } from "@/components/DraftEditor";
import { backendApi } from "@/lib/server-api";

export default async function DraftPage({ params }: { params: Promise<{ id: string }> }) {
  const data = await backendApi.getDraftEditorData((await params).id);
  if (!data) notFound();
  return <DraftEditor draft={data.draft} similar={data.similar} avgWords={data.avgWords} />;
}
