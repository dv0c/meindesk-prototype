// app/api/team/[siteId]/route.ts
import { getAuthSession } from "@/lib/auth"; // your auth helper
import { db } from "@/lib/db"; // Prisma client
import { deleteResourcesByTag } from "@/lib/cloudinary";
import { revalidateTag, revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ siteId: string }> }
) {
  const { siteId } = await params;
  try {
    // 1. Get logged in user
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Find the site
    const site = await db.site.findUnique({
      where: { id: siteId },
      include: {
        user: {select:{id:true,name:true,image:true}},
        subscription: true,
        features: true,
      },
    });

    if (!site) {
      return NextResponse.json({ error: "Site not found" }, { status: 404 });
    }

    // 3. Check if user owns it or is a member
    if (site.userId !== session.user.id) {
      // Check membership if not owner
      const membershipCheck = await db.site.findUnique({
        where: { id: siteId },
        select: { members: { where: { id: session.user.id } } }
      })
      if (!membershipCheck?.members.length) {
        return NextResponse.json({ error: "Access denied" }, { status: 403 });
      }
    }

    // 4. Return site as the team
    return NextResponse.json({site:{...site,settings:undefined}});
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: "Something went wrong " },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ siteId: string }> }
) {
  const { siteId } = await params;

  try {
    // 1. Get logged in user
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 2. Find the site
    const site = await db.site.findUnique({
      where: { id: siteId },
    });

    if (!site) {
      return NextResponse.json({ error: "Site not found" }, { status: 404 });
    }

    // 3. Check if user owns it
    if (site.userId !== session.user.id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    // 4. Delete all Cloudinary images tagged with this siteId
    try {
      const cloudinaryResult = await deleteResourcesByTag(siteId);
      console.log(`Deleted ${cloudinaryResult.deleted} Cloudinary resources for site ${siteId}`);
    } catch (cloudinaryError) {
      console.error("Failed to delete Cloudinary resources, continuing with site deletion:", cloudinaryError);
      // Continue with site deletion even if Cloudinary cleanup fails
    }

    // 5. Delete the site and any related records if necessary
    // Also triple-check if user owns the site
    await db.$transaction([
      db.site.delete({ where: { id: siteId, userId: session.user.id } }),
      db.domainBinding.deleteMany({where:{siteId}}),
      db.domainPreference.deleteMany({where:{siteId}}),
      db.domainEvent.deleteMany({where:{siteId}}),
    ]);

    return NextResponse.json({ message: "Site deleted successfully" });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to delete site" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ siteId: string }> }
) {
  const { siteId } = await params;

  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { title, description, link, home_Id, features } = body;

    // 1. Find the site
    const site = await db.site.findUnique({
      where: { id: siteId },
    });

    if (!site) {
      return NextResponse.json({ error: "Site not found" }, { status: 404 });
    }

    if(site.userId!==session.user.id) return NextResponse.json({error:"Owner required"},{status:403})
    if((title!==undefined && (typeof title!=="string"||!title.trim()||title.length>70)) ||
       (description!==undefined && (typeof description!=="string"||description.length>500))){
      return NextResponse.json({error:"Invalid website details"},{status:400})
    }
    if(link!==undefined && link!==site.url) return NextResponse.json({error:"Use domain settings to change the URL."},{status:400})
    // 3. Update the site
    // Remove id from features if present, as it causes Prisma error during update
    let featuresData = undefined;
    if (features) {
      const { id, ...rest } = features;
      featuresData = rest;
    }

    const updatedSite = await db.site.update({
      where: { id: siteId },
      data: {
        title: title ?? site.title,
        description: description ?? site.description,
        url: link ?? site.url,
        home_Id: home_Id ?? site.home_Id,
        features: featuresData ? {
          upsert: {
            create: featuresData,
            update: featuresData
          }
        } : undefined
      },
    });

    // 4. Revalidate cache for this team/site
    try {
      revalidateTag(`team-${siteId}`, "max");
      revalidateTag("active-team", {expire:0});
      revalidatePath("/(tenant)/[tenantId]", "layout");
    } catch (e) {
      console.warn("Revalidation failed:", e);
    }

    return NextResponse.json({ site: {...updatedSite,settings:undefined} });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to update site" },
      { status: 500 }
    );
  }
}
