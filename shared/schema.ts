import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, integer, timestamp, pgEnum, json } from "drizzle-orm/pg-core";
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
  "Tech",
  "Legal",
  "Marketing",
  "Coaching",
  "Admin",
  "Operations",
  "Photography",
  "Writing",
  "Finance",
  "Consumer Products",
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
  categories: json("categories").$type<string[]>().notNull().default([]),
  images: json("images").$type<string[]>().notNull().default([]),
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
  categories: json("categories").$type<string[]>().notNull().default([]),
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

// Notifications table
export const notifications = pgTable("notifications", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  relatedProposalId: integer("related_proposal_id").references(() => barterProposals.id, { onDelete: "set null" }),
  read: boolean("read").notNull().default(false),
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
  notifications: many(notifications),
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
const locationRefinements = {
  city: z.string().optional().nullable().refine(
    (v) => !v || isValidCity(v),
    "City name contains invalid characters"
  ),
  country: z.string().optional().nullable().refine(
    (v) => !v || isValidCountry(v),
    "Invalid country"
  ),
};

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
}).extend({
  images: z.array(z.string()).max(5).default([]),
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

export const insertNotificationSchema = createInsertSchema(notifications).omit({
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
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;

// Location validation
export const VALID_COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda",
  "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan", "Bahamas", "Bahrain",
  "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan",
  "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria",
  "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia", "Cameroon", "Canada",
  "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros",
  "Congo", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic",
  "Democratic Republic of the Congo", "Denmark", "Djibouti", "Dominica",
  "Dominican Republic", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea",
  "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji", "Finland", "France",
  "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada",
  "Guatemala", "Guinea", "Guinea-Bissau", "Guyana", "Haiti", "Honduras", "Hungary",
  "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy",
  "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", "Kuwait",
  "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya",
  "Liechtenstein", "Lithuania", "Luxembourg", "Madagascar", "Malawi", "Malaysia",
  "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius",
  "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco",
  "Mozambique", "Myanmar", "Namibia", "Nauru", "Nepal", "Netherlands",
  "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia",
  "Norway", "Oman", "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea",
  "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Qatar", "Romania",
  "Russia", "Rwanda", "Saint Kitts and Nevis", "Saint Lucia",
  "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe",
  "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore",
  "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa",
  "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname",
  "Sweden", "Switzerland", "Syria", "Taiwan", "Tajikistan", "Tanzania", "Thailand",
  "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey",
  "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates",
  "United Kingdom", "United States", "Uruguay", "Uzbekistan", "Vanuatu",
  "Vatican City", "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe",
] as const;

export function isValidCountry(value: string): boolean {
  return (VALID_COUNTRIES as readonly string[]).includes(value);
}

// City: only letters (including accented), spaces, hyphens, apostrophes, periods — no commas
const CITY_PATTERN = /^[a-zA-ZÀ-ÖØ-öø-ÿ\s'\-\.]+$/;

export function isValidCity(value: string): boolean {
  if (!value) return true;
  if (value.length > 100) return false;
  return CITY_PATTERN.test(value);
}

// Categories list for UI
export const CATEGORIES = [
  "Design",
  "Development",
  "Tech",
  "Legal",
  "Marketing",
  "Coaching",
  "Admin",
  "Operations",
  "Photography",
  "Writing",
  "Finance",
  "Consumer Products",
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
