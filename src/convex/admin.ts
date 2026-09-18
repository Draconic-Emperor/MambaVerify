import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

/** Requires the signed-in user to have the admin role. */
async function requireAdmin(ctx: { db: any; auth: any }) {
  const userId = await getAuthUserId(ctx);
  if (userId === null) throw new Error("Not authenticated");
  const user = await ctx.db.get(userId);
  if (!user || user.role !== "admin") throw new Error("Admin access required");
  return user;
}

export const stats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Not authenticated");
    const me = await ctx.db.get(userId);
    if (!me || me.role !== "admin") throw new Error("Admin access required");

    const [users, scans, reports] = await Promise.all([
      ctx.db.query("users").collect(),
      ctx.db.query("scans").collect(),
      ctx.db.query("scamReports").collect(),
    ]);

    const categoryCounts: Record<string, number> = {};
    for (const r of reports) {
      categoryCounts[r.category] = (categoryCounts[r.category] ?? 0) + 1;
    }

    const recentReports = await ctx.db
      .query("scamReports")
      .order("desc")
      .take(10);

    const highRiskScans = scans.filter((s) => s.riskLevel === "high").length;

    return {
      totalUsers: users.length,
      totalScans: scans.length,
      totalReports: reports.length,
      highRiskScans,
      categories: Object.entries(categoryCounts)
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count),
      recentReports,
    };
  },
});

/** Update the signed-in user's display name. */
export const updateProfile = mutation({
  args: { name: v.string() },
  handler: async (ctx, { name }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Not authenticated");
    const trimmed = name.trim();
    if (!trimmed) throw new Error("Name cannot be empty");
    await ctx.db.patch(userId, { name: trimmed.slice(0, 60) });
  },
});

/** One-time bootstrap: promote the first-ever caller to admin. */
export const claimAdmin = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Not authenticated");
    const me = await ctx.db.get(userId);
    if (!me) throw new Error("User not found");
    if (me.role === "admin") return "already-admin";

    const admins = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("role"), "admin"))
      .collect();
    if (admins.length > 0) {
      throw new Error("An admin already exists.");
    }
    await ctx.db.patch(userId, { role: "admin" });
    return "promoted";
  },
});
