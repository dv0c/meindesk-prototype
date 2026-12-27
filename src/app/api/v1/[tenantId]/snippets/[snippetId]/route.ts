"use server"
import {releaseResponse} from "@/builder/api"

import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import {
    createErrorResponse,
    requireAuth,
    requireSiteAccess,
} from "@/lib/security/route-auth";

// GET /api/v1/[tenantId]/snippets/[snippetId] -> get a single snippet
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ tenantId: string; snippetId: string }> }
) {
    const { tenantId, snippetId } = await params;
    const release = await releaseResponse(req, tenantId, "snippets", snippetId)
    if (release) return release


    try {
        const snippet = await db.snippet.findFirst({
            where: { id: snippetId, siteId: tenantId },
        });

        if (!snippet) {
            return NextResponse.json({ error: "Snippet not found" }, { status: 404 });
        }

        return NextResponse.json(snippet, { status: 200 });
    } catch (err) {
        console.error("Failed to fetch snippet:", err);
        return NextResponse.json({ error: "Failed to fetch snippet" }, { status: 500 });
    }
}

// PUT /api/v1/[tenantId]/snippets/[snippetId] -> update a snippet
export async function PUT(
    req: NextRequest,
    { params }: { params: Promise<{ tenantId: string; snippetId: string }> }
) {
    const { tenantId, snippetId } = await params;

    try {
        const session = await requireAuth();
        await requireSiteAccess(tenantId, session.user.id);

        const body = await req.json();
        const { name, description, category, thumbnail, content } = body;

        // Check if snippet exists and belongs to this site
        const existing = await db.snippet.findFirst({
            where: { id: snippetId, siteId: tenantId },
        });

        if (!existing) {
            return NextResponse.json({ error: "Snippet not found" }, { status: 404 });
        }

        const updated = await db.snippet.update({
            where: { id: snippetId },
            data: {
                ...(name !== undefined && { name }),
                ...(description !== undefined && { description }),
                ...(category !== undefined && { category }),
                ...(thumbnail !== undefined && { thumbnail }),
                ...(content !== undefined && { content }),
            },
        });

        return NextResponse.json(updated, { status: 200 });
    } catch (err) {
        return createErrorResponse(err);
    }
}

// DELETE /api/v1/[tenantId]/snippets/[snippetId] -> delete a snippet
export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ tenantId: string; snippetId: string }> }
) {
    const { tenantId, snippetId } = await params;

    try {
        const session = await requireAuth();
        await requireSiteAccess(tenantId, session.user.id);

        // Check if snippet exists and belongs to this site
        const existing = await db.snippet.findFirst({
            where: { id: snippetId, siteId: tenantId },
        });

        if (!existing) {
            return NextResponse.json({ error: "Snippet not found" }, { status: 404 });
        }

        await db.snippet.delete({
            where: { id: snippetId },
        });

        return NextResponse.json({ success: true }, { status: 200 });
    } catch (err) {
        return createErrorResponse(err);
    }
}
