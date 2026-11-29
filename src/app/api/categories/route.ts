/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Category from "@/models/Category";
import { hasPermission } from "@/lib/iam";
import { getSessionUser } from "@/lib/auth";
import AuditLog from "@/models/AuditLog";

// GET: Fetch all categories
export async function GET() {
  try {
    await connectDB();
    const categories = await Category.find({}).sort({ createdAt: -1 });
    return NextResponse.json(
      { success: true, data: categories },
      { status: 200 },
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}

// POST: Create a new category
export async function POST(req: Request) {
  try {
    await connectDB();

    // 1. Authenticate & authorize
    const session = await getSessionUser();
    if (!session || !session.id) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 },
      );
    }

    if (!hasPermission(session.permissions, "products:write")) {
      return NextResponse.json(
        {
          success: false,
          error: "Forbidden: missing products:write permission",
        },
        { status: 403 },
      );
    }

    // 2. Create category
    const body = await req.json();
    const category = await Category.create(body);

    // 3. Write audit log (non-blocking if audit write fails)
    try {
      await AuditLog.create({
        actorId: session.id,
        actorEmail: session.email,
        actorRole: session.role,
        action: "category.create",
        targetType: "category",
        targetId: String(category._id),
        metadata: {
          name: category.name ?? body?.name,
        },
        ipAddress:
          req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
          req.headers.get("x-real-ip") ??
          "unknown",
      });
    } catch (auditErr) {
      console.error(
        "Failed to record audit log for category.create:",
        auditErr,
      );
    }

    return NextResponse.json(
      { success: true, data: category },
      { status: 201 },
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to create category";
    return NextResponse.json(
      { success: false, error: message },
      { status: 400 },
    );
  }
}
