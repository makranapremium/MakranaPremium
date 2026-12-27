import "server-only";
import nodemailer from "nodemailer";
import { Resend } from "resend";
import type { Data } from "../fields";
import { getSettings } from "./store";

const esc = (v: unknown) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");

export const emailProvider = () => (process.env.RESEND_API_KEY ? "Resend" : process.env.SMTP_HOST ? "SMTP" : null);

/** Emails the business about a new enquiry. The lead is already saved, so a failure here loses nothing. */
export async function notifyLead(lead: Data) {
  const provider = emailProvider();
  const { integrations: cfg, business } = await getSettings();
  if (!provider || !cfg.notifyEnabled || !cfg.notifyTo) return;

  const rows = [["Lead ID", lead.leadId], ["Full name", lead.name], ["Phone number", lead.phone], ["Email address", lead.email], ["Location", [lead.city, lead.state, lead.country].filter(Boolean).join(", ")], ["Product", lead.product], ["Collection", lead.collectionName], ["Sent from", lead.source]].filter(([, v]) => v);
  const html = `<div style="background:#f5f5f5;padding:32px 12px;font-family:Arial,Helvetica,sans-serif;color:#1f2937">
<div style="max-width:650px;margin:auto;background:#fff;border-radius:16px;overflow:hidden">
<div style="background:#111827;padding:32px;text-align:center"><h1 style="margin:0;color:#fff;font-size:26px">New Marble Enquiry</h1><p style="margin:10px 0 0;color:#fbbf24;font-size:14px">${esc(business.name)}</p></div>
<div style="padding:32px">${rows.map(([k, v]) => `<p style="margin:0 0 14px"><span style="display:block;font-size:12px;color:#6b7280">${esc(k)}</span><strong style="font-size:16px">${esc(v)}</strong></p>`).join("")}
<div style="margin-top:20px;padding:18px;background:#fffbeb;border-radius:12px;white-space:pre-wrap;line-height:1.7">${esc(lead.message)}</div></div></div></div>`;

  const mail = { from: `${business.name.replace(/[<>"\r\n]/g, "")} Website <${cfg.notifyFrom}>`, to: cfg.notifyTo as string, subject: `New Marble Enquiry from ${String(lead.name).replace(/[\r\n]/g, " ")}`, html, ...(lead.email ? { replyTo: lead.email as string } : {}) };
  if (provider === "Resend") {
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send(mail);
    if (error) throw new Error(error.message);
  } else {
    const port = Number(process.env.SMTP_PORT || 587);
    await nodemailer.createTransport({ host: process.env.SMTP_HOST, port, secure: port === 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } }).sendMail(mail);
  }
}
