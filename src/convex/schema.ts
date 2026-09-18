import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { Infer, v } from "convex/values";

// default user roles. can add / remove based on the project as needed
export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  MEMBER: "member",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.ADMIN),
  v.literal(ROLES.USER),
  v.literal(ROLES.MEMBER),
);
export type Role = Infer<typeof roleValidator>;

export const scamCategories = [
  "phone",
  "email",
  "website",
  "message",
] as const;
export type ScamCategory = (typeof scamCategories)[number];

const schema = defineSchema(
  {
    // default auth tables using convex auth.
    ...authTables, // do not remove or modify

    // the users table is the default users table that is brought in by the authTables
    users: defineTable({
      name: v.optional(v.string()), // name of the user. do not remove
      image: v.optional(v.string()), // image of the user. do not remove
      email: v.optional(v.string()), // email of the user. do not remove
      emailVerificationTime: v.optional(v.number()), // email verification time. do not remove
      isAnonymous: v.optional(v.boolean()), // is the user anonymous. do not remove

      role: v.optional(roleValidator), // role of the user. do not remove
    }).index("email", ["email"]), // index for the email. do not remove or modify

    // Community scam reports
    scamReports: defineTable({
      category: v.union(...scamCategories.map((c) => v.literal(c))),
      phoneNumber: v.optional(v.string()),
      email: v.optional(v.string()),
      website: v.optional(v.string()),
      message: v.optional(v.string()),
      description: v.string(),
      reporterName: v.optional(v.string()),
      reporterEmail: v.optional(v.string()),
      userId: v.optional(v.id("users")),
      createdAt: v.number(),
    })
      .index("by_category", ["category"])
      .index("by_phone_number", ["phoneNumber"])
      .index("by_email", ["email"])
      .index("by_website", ["website"])
      .index("by_user", ["userId"])
      .searchIndex("search_text", {
        searchField: "description",
        filterFields: ["category", "phoneNumber", "email", "website"],
      }),

    // Scam message scans
    scans: defineTable({
      userId: v.optional(v.id("users")),
      submittedText: v.string(),
      riskScore: v.number(),
      riskLevel: v.union(
        v.literal("low"),
        v.literal("medium"),
        v.literal("high"),
      ),
      redFlags: v.array(
        v.object({
          phrase: v.string(),
          weight: v.number(),
          explanation: v.string(),
        }),
      ),
      createdAt: v.number(),
    }).index("by_user", ["userId"]),

    // Educational articles (seeded from src/lib/education-content.ts)
    educationalArticles: defineTable({
      slug: v.string(),
      title: v.string(),
      category: v.string(),
      summary: v.string(),
      content: v.string(),
    })
      .index("by_slug", ["slug"])
      .index("by_category", ["category"]),
  },
  {
    schemaValidation: false,
  },
);

export default schema;
