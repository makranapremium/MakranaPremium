import { NextResponse } from "next/server";
import { handler, body, objectId } from "@/cms/server/api";
import { guard, HttpError } from "@/cms/server/auth";
import { Lead } from "@/cms/server/models";
import { logActivity, plain } from "@/cms/server/store";
import { LEAD_STATUSES } from "@/cms/resources";

type Ctx = { params: Promise<{ id: string }> };

/** One lead plus earlier enquiries from the same phone or email. */
export const GET = handler(async (req, { params }: Ctx) => {
  await guard(req, "leads");
  const lead = await Lead.findById(objectId((await params).id)).lean<Record<string, never>>();
  if (!lead) throw new HttpError(404, "This lead no longer exists.");
  const same = [{ phone: lead.phone }, ...(lead.email ? [{ email: lead.email }] : [])];
  const others = await Lead.find({ _id: { $ne: lead._id }, $or: same }).select("leadId product message status createdAt").sort({ createdAt: -1 }).limit(20).lean();
  return NextResponse.json({ item: plain(lead), others: plain(others) });
});
export const PUT = handler(async (req, { params }: Ctx) => {
  const user = await guard(req, "leads");
  const b = await body(req);
  const lead = await Lead.findById(objectId((await params).id));
  if (!lead) throw new HttpError(404, "This lead no longer exists.");
  if (b.status !== undefined && b.status !== lead.status) {
    if (!LEAD_STATUSES.includes(b.status)) throw new HttpError(400, "Unknown status.");
    lead.status = b.status;
    lead.history.push({ status: b.status, by: user.name, at: new Date() });
    await logActivity(user, "marked as " + b.status, "lead", lead.leadId);
  }
  const note = String(b.note ?? "").trim().slice(0, 3000);
  if (note) {
    lead.notes.push({ text: note, by: user.name, at: new Date() });
    await logActivity(user, "added a note to", "lead", lead.leadId);
  }
  await lead.save();
  return NextResponse.json({ item: plain(lead.toObject()) });
});
export const DELETE = handler(async (req, { params }: Ctx) => {
  const user = await guard(req, "leads");
  const lead = await Lead.findByIdAndDelete(objectId((await params).id));
  if (!lead) throw new HttpError(404, "This lead no longer exists.");
  await logActivity(user, "deleted", "lead", lead.leadId);
  return NextResponse.json({ ok: true });
});
