import { after } from "next/server";
import { connectDB } from "@/lib/db";
import { clientIp, rateLimit } from "@/cms/server/auth";
import { Counter, Lead } from "@/cms/server/models";
import { notifyLead } from "@/cms/server/notify";

const bad = (error: string, status = 400) => Response.json({ success: false, error }, { status });

/** Every enquiry form on the website posts here. The lead is saved first, then emailed. */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") return bad("Invalid request.");
    const get = (k: string, max: number) => (typeof body[k] === "string" ? body[k].trim().slice(0, max + 1) : "");
    const lead = {
      name: get("name", 100), phone: get("phone", 30), email: get("email", 150).toLowerCase(), message: get("message", 5000),
      city: get("city", 80), state: get("state", 80), country: get("country", 80),
      product: get("product", 160), collectionName: get("collection", 160), source: get("source", 60) || "Website", pageUrl: get("pageUrl", 300),
    };
    const success = () => Response.json({ success: true, message: "Your enquiry has been sent successfully." });

    // Spam: people never see the "website" field, and nobody fills the form in under 2 seconds
    if (body.website || (typeof body.elapsed === "number" && body.elapsed < 2000)) return success();

    if (lead.name.length < 2 || lead.name.length > 100) return bad("Please enter a valid name.");
    if (lead.phone.length > 30 || lead.phone.replace(/\D/g, "").length < 7 || !/^[\d\s()+.-]+$/.test(lead.phone)) return bad("Please enter a valid phone number.");
    if (lead.email && (lead.email.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email))) return bad("Please enter a valid email address.");
    if (lead.message.length < 10) return bad("Please provide more details about your enquiry.");
    if (lead.message.length > 5000) return bad("Message is too long.");

    if (!(await rateLimit("lead", await clientIp(), 6, 600))) return bad("Too many enquiries. Please try again in a few minutes, or call us.", 429);

    await connectDB();
    const year = new Date().getFullYear();
    const { value } = await Counter.findOneAndUpdate({ _id: "lead-" + year }, { $inc: { value: 1 } }, { upsert: true, returnDocument: "after" });
    const saved = await Lead.create({ ...lead, leadId: "MP-" + year + "-" + String(value).padStart(4, "0"), status: "new", history: [{ status: "new", by: "Website", at: new Date() }] });
    const copy = saved.toObject();
    after(() => notifyLead(copy).catch((e) => console.error("Enquiry saved, but the email failed:", e)));
    return success();
  } catch (error) {
    console.error("Contact API error:", error);
    return bad("Something went wrong. Please try again.", 500);
  }
}
