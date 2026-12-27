import "server-only";
import { rx } from "./api";
import type { Data } from "../fields";
import { LEAD_STATUSES } from "../resources";

/** Dates in the filter are Indian calendar days. */
export function leadFilter(p: URLSearchParams): Data {
  const f: Data = {};
  const q = p.get("q")?.trim();
  if (q) f.$or = ["name", "phone", "email", "leadId", "message", "city"].map((k) => ({ [k]: rx(q) }));
  if (LEAD_STATUSES.includes(p.get("status") ?? "")) f.status = p.get("status");
  if (p.get("product")) f.product = String(p.get("product"));
  if (p.get("source")) f.source = String(p.get("source"));
  const day = /^\d{4}-\d{2}-\d{2}$/;
  const from = p.get("from") ?? "", to = p.get("to") ?? "";
  if (day.test(from) || day.test(to)) {
    f.createdAt = {
      ...(day.test(from) ? { $gte: new Date(from + "T00:00:00+05:30") } : {}),
      ...(day.test(to) ? { $lte: new Date(to + "T23:59:59.999+05:30") } : {}),
    };
  }
  return f;
}
