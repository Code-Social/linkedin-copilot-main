"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PostMetricsBar } from "@/components/PostMetricsBar";
import { Button, ErrorNote, PageHeader } from "@/components/ui";
import { api } from "@/lib/client";

export default function NewDraftPage() {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function create() {
    setSaving(true);
    try {
      const d = await api<{ id: string }>("/api/drafts", "POST", { body });
      router.push(`/drafts/${d.id}`);
    } catch (e) {
      setError((e as Error).message);
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="New draft"
        subtitle="Write or paste your post. You can schedule it and track its status from the editor."
      />
      <div className="card p-1">
        <textarea
          autoFocus
          className="post-text min-h-[360px] w-full resize-y rounded-lg bg-transparent px-4 py-3 outline-none"
          placeholder="Start writing..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <PostMetricsBar
          text={body}
          className="border-t border-line px-3 py-2"
        />
      </div>
      <div className="mt-3">
        <ErrorNote error={error} />
      </div>
      <Button
        className="mt-3"
        onClick={create}
        loading={saving}
        disabled={!body.trim()}
      >
        Open in editor
      </Button>
    </>
  );
}