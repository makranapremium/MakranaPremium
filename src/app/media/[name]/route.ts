import { Readable } from "stream";
import { connectDB } from "@/lib/db";
import { bucket } from "@/cms/server/media";

/** Serves files stored in the database (used when Cloudinary is not configured). */
export async function GET(req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!/^[\w-]+\.(jpg|png|gif|webp|avif|mp4|webm)$/.test(name)) return new Response("Not found", { status: 404 });
  await connectDB();
  const [file] = await bucket().find({ filename: name }).toArray();
  if (!file) return new Response("Not found", { status: 404 });

  const headers: Record<string, string> = {
    "Content-Type": String(file.metadata?.mime ?? "application/octet-stream"),
    "Cache-Control": "public, max-age=31536000, immutable",
    "Accept-Ranges": "bytes",
  };
  // Browsers ask for parts of a video so visitors can skip ahead
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get("range") ?? "");
  const start = m ? Number(m[1]) : 0;
  const end = m && m[2] ? Math.min(Number(m[2]), file.length - 1) : file.length - 1;
  if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + file.length } });
  headers["Content-Length"] = String(end - start + 1);
  if (m) headers["Content-Range"] = "bytes " + start + "-" + end + "/" + file.length;
  const stream = bucket().openDownloadStream(file._id, { start, end: end + 1 });
  return new Response(Readable.toWeb(stream) as ReadableStream, { status: m ? 206 : 200, headers });
}
