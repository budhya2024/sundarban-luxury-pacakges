import { NextRequest, NextResponse } from "next/server";
import { asc, desc, eq, and } from "drizzle-orm";
import { db } from "@/db";
import { tourPackages } from "@/db/schema";
import {
  AdminTourPackage,
  initialAdminPackages,
  isSonarBanglaPackage,
} from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sort = searchParams.get("sort") || "createdAt_asc";
    const status = searchParams.get("status") || "Active";
    const featured = searchParams.get("featured");
    const category = searchParams.get("category");
    const limitParam = searchParams.get("limit");

    // Build conditions
    const conditions = [];
    if (status && status !== "all") {
      conditions.push(eq(tourPackages.status, status));
    }
    if (featured === "true") {
      conditions.push(eq(tourPackages.featured, true));
    }
    if (category) {
      conditions.push(eq(tourPackages.category, category));
    }

    // Determine sorting order
    let orderByClause;
    switch (sort) {
      case "createdAt_asc":
      case "created_asc":
        orderByClause = asc(tourPackages.createdAt);
        break;
      case "createdAt_desc":
      case "created_desc":
        orderByClause = desc(tourPackages.createdAt);
        break;
      case "price_asc":
        orderByClause = asc(tourPackages.price);
        break;
      case "price_desc":
        orderByClause = desc(tourPackages.price);
        break;
      default:
        orderByClause = asc(tourPackages.createdAt);
    }

    const baseQuery = db
      .select()
      .from(tourPackages)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(orderByClause);

    const limitNum = limitParam ? parseInt(limitParam, 10) : NaN;
    const packages =
      !isNaN(limitNum) && limitNum > 0
        ? await baseQuery.limit(limitNum)
        : await baseQuery;

    if (packages.length === 0) {
      return NextResponse.json({
        success: true,
        packages: initialAdminPackages,
      });
    }

    // If an unseeded server DB has normal packages but no Sonar Bangla packages yet,
    // include the default Resort Stay packages so the Sonar Bangla section remains visible.
    let resultPackages: ((typeof packages)[number] | AdminTourPackage)[] = packages;
    if (!limitParam && (!category || category === "Resort Stay")) {
      const allDbMeta = await db
        .select({
          category: tourPackages.category,
          slug: tourPackages.slug,
          name: tourPackages.name,
        })
        .from(tourPackages);

      const hasAnySonarInDb = allDbMeta.some((p) => isSonarBanglaPackage(p));
      if (!hasAnySonarInDb) {
        const defaultSonarPackages = initialAdminPackages.filter((p) => {
          if (!isSonarBanglaPackage(p)) return false;
          if (status && status !== "all" && p.status !== status) return false;
          if (featured === "true" && !p.featured) return false;
          return true;
        });
        resultPackages = [...packages, ...defaultSonarPackages];
      }
    }

    return NextResponse.json({
      success: true,
      packages: resultPackages,
    });
  } catch (error: unknown) {
    console.error("Error fetching tour packages:", error);
    // Graceful fallback to static initial packages
    return NextResponse.json({
      success: true,
      packages: initialAdminPackages,
      fallback: true,
    });
  }
}
