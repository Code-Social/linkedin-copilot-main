import { Calendar } from "@/components/Calendar";
import { PageHeader } from "@/components/ui";
import { backendApi } from "@/lib/server-api";

export default async function CalendarPage() {
  const { ideas, drafts, sampleTopics } = await backendApi.getCalendar();
  return (
    <>
      <PageHeader title="Calendar" subtitle="Drag ideas and drafts onto a day. Posted work shows up on the day it went out." />
      <Calendar ideas={ideas} drafts={drafts} sampleTopics={sampleTopics} />
    </>
  );
}
