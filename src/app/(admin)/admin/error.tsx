"use client";

import { Panel, Problem } from "@/components/admin/cms/ui";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return <Panel><Problem message="Please try again. If it keeps happening, check that the database is running." retry={reset} /></Panel>;
}
