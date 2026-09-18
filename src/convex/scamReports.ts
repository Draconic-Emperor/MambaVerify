import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

const categoryValidator = v.union(
  v.literal("phone"),
  v.literal("email"),
  v.literal("website"),
  v.literal("message"),
);

/** Public list of recent community reports. */
export const list = query({
  args: {
    limit: v.optional(v.number()),
    category: v.optional(categoryValidator),
  },
  handler: async (ctx, args) => {
    if (args.category) {
      return await ctx.db
        .query("scamReports")
        .withIndex("by_category", (q) => q.eq("category", args.category!))
        .order("desc")
        .take(args.limit ?? 20);
    }
    return await ctx.db
      .query("scamReports")
      .order("desc")
      .take(args.limit ?? 20);
  },
});

/** Search by an identifier (phone / email / website) with description fallback. */
export const search = query({
  args: { q: v.string() },
  handler: async (ctx, { q }) => {
    const term = q.trim();
    if (term.length < 3) return [];
    const lower = term.toLowerCase();
    const byPhone = await ctx.db
      .query("scamReports")
      .withIndex("by_phone_number", (i) => i.eq("phoneNumber", term))
      .take(25);
    const byEmail = await ctx.db
      .query("scamReports")
      .withIndex("by_email", (i) => i.eq("email", lower))
      .take(25);
    const byWebsite = await ctx.db
      .query("scamReports")
      .withIndex("by_website", (i) => i.eq("website", lower))
      .take(25);

    const seen = new Set(byPhone.map((r) => r._id));
    const merged = [...byPhone, ...byEmail, ...byWebsite];
    for (const r of merged) seen.add(r._id);

    if (merged.length === 0) {
      // fallback: full-text over descriptions
      return await ctx.db
        .query("scamReports")
        .withSearchIndex("search_text", (s) => s.search("description", term))
        .take(25);
    }
    return merged;
  },
});

/** Reports submitted by the signed-in user. */
export const mine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];
    return await ctx.db
      .query("scamReports")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(100);
  },
});

/** Create a community report. Works signed-in or signed-out. */
export const create = mutation({
  args: {
    category: categoryValidator,
    phoneNumber: v.optional(v.string()),
    email: v.optional(v.string()),
    website: v.optional(v.string()),
    message: v.optional(v.string()),
    description: v.string(),
    reporterName: v.optional(v.string()),
    reporterEmail: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!args.description.trim()) {
      throw new Error("Please describe the scam attempt.");
    }
    const id = await ctx.db.insert("scamReports", {
      category: args.category,
      phoneNumber: args.phoneNumber?.trim() || undefined,
      email: args.email?.trim().toLowerCase() || undefined,
      website: args.website?.trim().toLowerCase() || undefined,
      message: args.message?.trim() || undefined,
      description: args.description.trim(),
      reporterName: args.reporterName?.trim() || undefined,
      reporterEmail: args.reporterEmail?.trim().toLowerCase() || undefined,
      userId: userId ?? undefined,
      createdAt: Date.now(),
    });
    return id;
  },
});
