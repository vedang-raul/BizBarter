import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const barterStatusEnum = pgEnum("barter_status", [
  "PENDING",
  "ACCEPTED",
  "DECLINED",
  "COMPLETED",
  "CANCELLED"
]);

export const categoryEnum = pgEnum("category", [
  "Design",
  "Development",
  "Legal",
  "Marketing",
  "Coaching",
  "Admin",
  "Photography",
  "Writing",
  "Finance",
  "Other"
]);

// Users table
export const users = pgTable("users", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  companyName: text("company_name"),
  role: text("role").default("Founder"),
  about: text("about"),
  skills: text("skills"),
  city: text("city"),
  country: text("country"),
  website: text("website"),
  linkedin: text("linkedin"),
  isAdmin: boolean("is_admin").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Offers table
export const offers = pgTable("offers", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  estimatedValue: integer("estimated_value"),
  isRemoteFriendly: boolean("is_remote_friendly").default(true),
  city: text("city"),
  country: text("country"),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Requests table
export const requests = pgTable("requests", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  estimatedValue: integer("estimated_value"),
  isRemoteFriendly: boolean("is_remote_friendly").default(true),
  city: text("city"),
  country: text("country"),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Barter Proposals table
export const barterProposals = pgTable("barter_proposals", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  initiatorId: integer("initiator_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  recipientId: integer("recipient_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  initiatorOfferId: integer("initiator_offer_id").references(() => offers.id, { onDelete: "set null" }),
  initiatorRequestId: integer("initiator_request_id").references(() => requests.id, { onDelete: "set null" }),
  recipientOfferId: integer("recipient_offer_id").references(() => offers.id, { onDelete: "set null" }),
  recipientRequestId: integer("recipient_request_id").references(() => requests.id, { onDelete: "set null" }),
  message: text("message"),
  status: text("status").notNull().default("PENDING"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Messages table
export const messages = pgTable("messages", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  barterProposalId: integer("barter_proposal_id").notNull().references(() => barterProposals.id, { onDelete: "cascade" }),
  senderId: integer("sender_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Reviews table - for rating users after completed barters
export const reviews = pgTable("reviews", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  barterProposalId: integer("barter_proposal_id").notNull().references(() => barterProposals.id, { onDelete: "cascade" }),
  reviewerId: integer("reviewer_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  revieweeId: integer("reviewee_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  offers: many(offers),
  requests: many(requests),
  initiatedProposals: many(barterProposals, { relationName: "initiator" }),
  receivedProposals: many(barterProposals, { relationName: "recipient" }),
  messages: many(messages),
  reviewsGiven: many(reviews, { relationName: "reviewer" }),
  reviewsReceived: many(reviews, { relationName: "reviewee" }),
}));

export const offersRelations = relations(offers, ({ one }) => ({
  user: one(users, {
    fields: [offers.userId],
    references: [users.id],
  }),
}));

export const requestsRelations = relations(requests, ({ one }) => ({
  user: one(users, {
    fields: [requests.userId],
    references: [users.id],
  }),
}));

export const barterProposalsRelations = relations(barterProposals, ({ one, many }) => ({
  initiator: one(users, {
    fields: [barterProposals.initiatorId],
    references: [users.id],
    relationName: "initiator",
  }),
  recipient: one(users, {
    fields: [barterProposals.recipientId],
    references: [users.id],
    relationName: "recipient",
  }),
  initiatorOffer: one(offers, {
    fields: [barterProposals.initiatorOfferId],
    references: [offers.id],
  }),
  initiatorRequest: one(requests, {
    fields: [barterProposals.initiatorRequestId],
    references: [requests.id],
  }),
  recipientOffer: one(offers, {
    fields: [barterProposals.recipientOfferId],
    references: [offers.id],
  }),
  recipientRequest: one(requests, {
    fields: [barterProposals.recipientRequestId],
    references: [requests.id],
  }),
  messages: many(messages),
  reviews: many(reviews),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  barterProposal: one(barterProposals, {
    fields: [messages.barterProposalId],
    references: [barterProposals.id],
  }),
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  barterProposal: one(barterProposals, {
    fields: [reviews.barterProposalId],
    references: [barterProposals.id],
  }),
  reviewer: one(users, {
    fields: [reviews.reviewerId],
    references: [users.id],
    relationName: "reviewer",
  }),
  reviewee: one(users, {
    fields: [reviews.revieweeId],
    references: [users.id],
    relationName: "reviewee",
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  isAdmin: true,
});

export const insertOfferSchema = createInsertSchema(offers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRequestSchema = createInsertSchema(requests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBarterProposalSchema = createInsertSchema(barterProposals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Offer = typeof offers.$inferSelect;
export type InsertOffer = z.infer<typeof insertOfferSchema>;
export type Request = typeof requests.$inferSelect;
export type InsertRequest = z.infer<typeof insertRequestSchema>;
export type BarterProposal = typeof barterProposals.$inferSelect;
export type InsertBarterProposal = z.infer<typeof insertBarterProposalSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;

// Categories list for UI
export const CATEGORIES = [
  "Design",
  "Development",
  "Legal",
  "Marketing",
  "Coaching",
  "Admin",
  "Photography",
  "Writing",
  "Finance",
  "Other"
] as const;

// Barter statuses for UI
export const BARTER_STATUSES = [
  "PENDING",
  "ACCEPTED",
  "DECLINED",
  "COMPLETED",
  "CANCELLED"
] as const;

export type BarterStatus = typeof BARTER_STATUSES[number];
export type Category = typeof CATEGORIES[number];
