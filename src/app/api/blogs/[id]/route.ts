import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { guard, HttpError } from "@/cms/server/auth";
import { logActivity, refreshSite } from "@/cms/server/store";
import { Blog } from "@/lib/models";
import slugify from "slugify";
import { moveUrl } from "@/cms/server/api";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/**
 * GET /api/blogs/[id]
 *
 * Fetch a single blog by MongoDB ID.
 */
export async function GET(_request: NextRequest, { params }: RouteContext) {
  try {
    await connectDB();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          message: "Invalid blog ID.",
        },
        { status: 400 },
      );
    }

    const blog = await Blog.findById(id).lean({ virtuals: true });

    if (!blog) {
      return NextResponse.json(
        {
          message: "Blog not found.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        id,
        ...blog,
      },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof HttpError) return NextResponse.json({ message: error.message }, { status: error.status });
    console.error("[GET /api/blogs/:id]", error);

    return NextResponse.json(
      {
        message: "Failed to fetch blog.",
      },
      { status: 500 },
    );
  }
}

/**
 * PUT /api/blogs/[id]
 *
 * Update an existing blog.
 */
export async function PUT(request: NextRequest, { params }: RouteContext) {
  try {
    await connectDB();
    const user = await guard(request, "blogs");

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          message: "Invalid blog ID.",
        },
        { status: 400 },
      );
    }

    const body = await request.json();

    const { title, slug, category, featuredImage, publishedAt, content, seo } = body;

    // Basic validation
    if (!title || !category || !featuredImage || !content || !seo) {
      return NextResponse.json(
        {
          message: "Title, category, featured image, and content are required.",
        },
        { status: 400 },
      );
    }

    if (!["marble-slab", "article"].includes(category)) {
      return NextResponse.json(
        {
          message: "Invalid blog category.",
        },
        { status: 400 },
      );
    }

    if (content.type !== "doc") {
      return NextResponse.json(
        {
          message: "Invalid Tiptap content.",
        },
        { status: 400 },
      );
    }

    const finalSlug = slugify(String(slug || title), { lower: true, strict: true });
    // Check slug belongs to another blog
    const existingBlog = await Blog.findOne({
      slug: finalSlug,
      _id: { $ne: id },
    });

    if (existingBlog) {
      return NextResponse.json(
        {
          message: "Another blog already uses this slug.",
        },
        { status: 409 },
      );
    }

    const current = await Blog.findById(id).select("seo slug").lean<{ seo?: object; slug: string }>();
    const blog = await Blog.findByIdAndUpdate(
      id,
      {
        title,
        slug: finalSlug,
        category,
        featuredImage,
        // This form edits two SEO fields; keep the rest set in the SEO Manager
        seo: { ...current?.seo, metaTitle: String(seo.metaTitle ?? ""), metaDescription: String(seo.metaDescription ?? "") },
        ...(publishedAt ? { publishedAt: new Date(publishedAt) } : {}),
        content,
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    ).lean();

    if (!blog) {
      return NextResponse.json(
        {
          message: "Blog not found.",
        },
        { status: 404 },
      );
    }

    if (current) await moveUrl("/blogs/post/" + current.slug, "/blogs/post/" + finalSlug);
    await logActivity(user, "updated", "blog post", title);
    refreshSite();
    return NextResponse.json(
      {
        message: "Blog updated successfully.",
        blog: { id, ...blog },
      },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof HttpError) return NextResponse.json({ message: error.message }, { status: error.status });
    console.error("[PUT /api/blogs/:id]", error);

    return NextResponse.json(
      {
        message: "Failed to update blog.",
      },
      { status: 500 },
    );
  }
}

/**
 * DELETE /api/blogs/[id]
 *
 * Delete a blog.
 */
export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  try {
    await connectDB();
    const user = await guard(_request, "blogs");

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          message: "Invalid blog ID.",
        },
        { status: 400 },
      );
    }

    const blog = await Blog.findByIdAndDelete(id);

    if (!blog) {
      return NextResponse.json(
        {
          message: "Blog not found.",
        },
        { status: 404 },
      );
    }

    await logActivity(user, "deleted", "blog post", blog.title);
    refreshSite();
    return NextResponse.json(
      {
        message: "Blog deleted successfully.",
      },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof HttpError) return NextResponse.json({ message: error.message }, { status: error.status });
    console.error("[DELETE /api/blogs/:id]", error);

    return NextResponse.json(
      {
        message: "Failed to delete blog.",
      },
      { status: 500 },
    );
  }
}
