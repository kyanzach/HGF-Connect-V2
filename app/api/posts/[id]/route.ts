import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: idStr } = await params;
  const id = parseInt(idStr);

  if (isNaN(id)) {
    return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
  }

  try {
    const post = await db.post.findUnique({
      where: { id },
      select: { authorId: true, type: true, aiCaption: true },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Allow deletion if the user is the original author OR is an admin/moderator
    const isOwnPost = String(post.authorId) === session.user.id;
    const isAuthorized = isOwnPost || ["admin", "moderator"].includes(session.user.role);

    if (!isAuthorized) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await db.post.delete({
      where: { id },
    });

    if (post.type === "PRAYER" && post.aiCaption) {
      const prId = parseInt(post.aiCaption);
      if (!isNaN(prId)) {
        await db.prayerRequest.deleteMany({
          where: { id: prId },
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("[DELETE /api/posts/[id]]", error?.message);
    return NextResponse.json({ error: "Failed to delete post" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: idStr } = await params;
  const id = parseInt(idStr, 10);
  if (isNaN(id)) {
    return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
  }

  try {
    const body = await request.json();

    const existing = await db.post.findUnique({
      where: { id },
      select: { id: true, authorId: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const isOwnPost = String(existing.authorId) === session.user.id;
    const isAdminOrMod = ["admin", "moderator"].includes(session.user?.role || "");

    const wantsPinChange = typeof body?.isPinned === "boolean";
    const wantsContentOrPhotoEdit =
      body?.content !== undefined || body?.imageUrl !== undefined || body?.clearPhotos === true;

    if (wantsPinChange && !isAdminOrMod) {
      return NextResponse.json({ error: "Forbidden — admin or moderator required to pin" }, { status: 403 });
    }

    if (wantsContentOrPhotoEdit && !isOwnPost && !isAdminOrMod) {
      return NextResponse.json({ error: "Forbidden — you cannot edit this post" }, { status: 403 });
    }

    if (!wantsPinChange && !wantsContentOrPhotoEdit) {
      return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
    }

    const data: Record<string, any> = {};

    if (wantsPinChange) {
      const isPinned = Boolean(body.isPinned);
      data.isPinned = isPinned;
      data.pinnedAt = isPinned ? new Date() : null;
      data.pinnedById = isPinned ? parseInt(session.user.id, 10) : null;
    }

    if (body?.content !== undefined) {
      data.content = typeof body.content === "string" ? body.content : null;
    }

    if (body?.imageUrl !== undefined) {
      data.imageUrl = typeof body.imageUrl === "string" && body.imageUrl.trim() ? body.imageUrl.trim() : null;
    }

    if (body?.clearPhotos === true) {
      await db.postPhoto.deleteMany({ where: { postId: id } });
    }

    const updated = await db.post.update({
      where: { id },
      data,
      select: {
        id: true,
        content: true,
        imageUrl: true,
        isPinned: true,
        pinnedAt: true,
        pinnedById: true,
        photos: {
          orderBy: { sortOrder: "asc" },
        },
      },
    });

    return NextResponse.json({ success: true, post: updated });
  } catch (error: any) {
    console.error("[PATCH /api/posts/[id]]", error?.message);
    return NextResponse.json({ error: "Failed to update post" }, { status: 500 });
  }
}
