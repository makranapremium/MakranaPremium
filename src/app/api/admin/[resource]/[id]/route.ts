import { NextResponse } from "next/server";
import { handler, body, deleteResource, MODELS, objectId, saveResource } from "@/cms/server/api";
import { guard, HttpError } from "@/cms/server/auth";
import { plain } from "@/cms/server/store";
import { RESOURCES } from "@/cms/resources";

type Ctx = { params: Promise<{ resource: string; id: string }> };
const find = (name: string) => {
  if (!Object.hasOwn(RESOURCES, name)) throw new HttpError(404, "Not found.");
  return RESOURCES[name];
};

export const GET = handler(async (req, { params }: Ctx) => {
  const { resource, id } = await params;
  await guard(req, find(resource).module);
  const doc = await MODELS[resource].findById(objectId(id)).lean();
  if (!doc) throw new HttpError(404, "Not found.");
  return NextResponse.json({ item: plain(doc) });
});
export const PUT = handler(async (req, { params }: Ctx) => {
  const { resource, id } = await params;
  const user = await guard(req, find(resource).module);
  return NextResponse.json({ item: await saveResource(resource, id, await body(req), user) });
});
export const DELETE = handler(async (req, { params }: Ctx) => {
  const { resource, id } = await params;
  const user = await guard(req, find(resource).module);
  await deleteResource(resource, id, user);
  return NextResponse.json({ ok: true });
});
