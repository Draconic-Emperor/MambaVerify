import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { analyzeMessage } from "../lib/scam-engine";

/** Run a scan. Persists only when a user is signed in. */
export const run = mutation({
  args: { text: v.string() },
  handler: async (ctx, { text }) => {
    const trimmed = text.trim();
    if (!trimmed) throw new Error("Paste a message to analyze.");
    if (trimmed.length > 10_000)
      throw new Error("Message is too long (10,000 character limit).");

    const result = analyzeMessage(trimmed);
    const userId = await getAuthUserId(ctx);

    await ctx.db.insert("scans", {
      userId: userId ?? undefined,
      submittedText: trimmed,
      riskScore: result.riskScore,
      riskLevel: result.riskLevel,
      redFlags: result.redFlags.map((f) => ({
        phrase: f.label,
        weight: f.weight,
        explanation: f.explanation,
      })),
      createdAt: Date.now(),
    });

    return result;
  },
});

/** Previous scans of the signed-in user. */
export const mine = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];
    return await ctx.db
      .query("scans")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(50);
  },
});

/** Total number of scans (public stat). */
export const count = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("scans").collect();
    return all.length;
  },
});
