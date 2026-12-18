import {
  users,
  offers,
  requests,
  barterProposals,
  messages,
  reviews,
  notifications,
  type User,
  type InsertUser,
  type Offer,
  type InsertOffer,
  type Request,
  type InsertRequest,
  type BarterProposal,
  type InsertBarterProposal,
  type Message,
  type InsertMessage,
  type Review,
  type InsertReview,
  type Notification,
  type InsertNotification,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, desc, count, sql } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  sessionStore: session.Store;
  
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, data: Partial<User>): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  
  // Offers
  getOffer(id: number): Promise<Offer | undefined>;
  getOffersByUser(userId: number): Promise<Offer[]>;
  getAllActiveOffers(): Promise<(Offer & { user: Pick<User, "id" | "name" | "role" | "city" | "country"> })[]>;
  createOffer(offer: InsertOffer): Promise<Offer>;
  updateOffer(id: number, data: Partial<Offer>): Promise<Offer | undefined>;
  deleteOffer(id: number): Promise<void>;
  getAllOffers(): Promise<(Offer & { user?: { name: string } })[]>;
  
  // Requests
  getRequest(id: number): Promise<Request | undefined>;
  getRequestsByUser(userId: number): Promise<Request[]>;
  getAllActiveRequests(): Promise<(Request & { user: Pick<User, "id" | "name" | "role" | "city" | "country"> })[]>;
  createRequest(request: InsertRequest): Promise<Request>;
  updateRequest(id: number, data: Partial<Request>): Promise<Request | undefined>;
  deleteRequest(id: number): Promise<void>;
  getAllRequests(): Promise<(Request & { user?: { name: string } })[]>;
  
  // Barter Proposals
  getBarterProposal(id: number): Promise<BarterProposal | undefined>;
  getBarterProposalWithDetails(id: number): Promise<any>;
  getBarterProposalsByUser(userId: number): Promise<any[]>;
  createBarterProposal(proposal: InsertBarterProposal): Promise<BarterProposal>;
  updateBarterProposal(id: number, data: Partial<BarterProposal>): Promise<BarterProposal | undefined>;
  getAllBarterProposals(): Promise<any[]>;
  
  // Messages
  getMessagesByProposal(proposalId: number): Promise<(Message & { sender: Pick<User, "id" | "name"> })[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  createMessageWithSender(message: InsertMessage): Promise<Message & { sender: Pick<User, "id" | "name"> }>;
  
  // Reviews
  getReviewsByUser(userId: number): Promise<(Review & { reviewer: Pick<User, "id" | "name"> })[]>;
  getReviewForProposal(proposalId: number, reviewerId: number): Promise<Review | undefined>;
  createReview(review: InsertReview): Promise<Review>;
  getUserRating(userId: number): Promise<{ averageRating: number; totalReviews: number }>;

  // Notifications
  createNotification(data: InsertNotification): Promise<Notification>;
  getNotificationsForUser(userId: number, limit?: number): Promise<Notification[]>;
  getUnreadCount(userId: number): Promise<number>;
  markNotificationRead(id: number, userId: number): Promise<void>;
  markAllNotificationsRead(userId: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: number, data: Partial<User>): Promise<User | undefined> {
    const [user] = await db.update(users).set({ ...data, updatedAt: new Date() }).where(eq(users.id, id)).returning();
    return user || undefined;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  // Offers
  async getOffer(id: number): Promise<Offer | undefined> {
    const [offer] = await db.select().from(offers).where(eq(offers.id, id));
    return offer || undefined;
  }

  async getOffersByUser(userId: number): Promise<Offer[]> {
    return await db.select().from(offers).where(eq(offers.userId, userId)).orderBy(desc(offers.createdAt));
  }

  async getAllActiveOffers(): Promise<(Offer & { user: Pick<User, "id" | "name" | "role" | "city" | "country"> })[]> {
    const result = await db
      .select({
        id: offers.id,
        userId: offers.userId,
        title: offers.title,
        description: offers.description,
        categories: offers.categories,
        images: offers.images,
        estimatedValue: offers.estimatedValue,
        isRemoteFriendly: offers.isRemoteFriendly,
        city: offers.city,
        country: offers.country,
        active: offers.active,
        createdAt: offers.createdAt,
        updatedAt: offers.updatedAt,
        user: {
          id: users.id,
          name: users.name,
          role: users.role,
          city: users.city,
          country: users.country,
        },
      })
      .from(offers)
      .innerJoin(users, eq(offers.userId, users.id))
      .where(eq(offers.active, true))
      .orderBy(desc(offers.createdAt));
    
    return result as any;
  }

  async createOffer(offer: InsertOffer): Promise<Offer> {
    const [newOffer] = await db.insert(offers).values(offer).returning();
    return newOffer;
  }

  async updateOffer(id: number, data: Partial<Offer>): Promise<Offer | undefined> {
    const [offer] = await db.update(offers).set({ ...data, updatedAt: new Date() }).where(eq(offers.id, id)).returning();
    return offer || undefined;
  }

  async deleteOffer(id: number): Promise<void> {
    await db.delete(offers).where(eq(offers.id, id));
  }

  async getAllOffers(): Promise<(Offer & { user?: { name: string } })[]> {
    const result = await db
      .select({
        id: offers.id,
        userId: offers.userId,
        title: offers.title,
        description: offers.description,
        categories: offers.categories,
        images: offers.images,
        estimatedValue: offers.estimatedValue,
        isRemoteFriendly: offers.isRemoteFriendly,
        city: offers.city,
        country: offers.country,
        active: offers.active,
        createdAt: offers.createdAt,
        updatedAt: offers.updatedAt,
        user: {
          name: users.name,
        },
      })
      .from(offers)
      .innerJoin(users, eq(offers.userId, users.id))
      .orderBy(desc(offers.createdAt));
    
    return result as any;
  }

  // Requests
  async getRequest(id: number): Promise<Request | undefined> {
    const [request] = await db.select().from(requests).where(eq(requests.id, id));
    return request || undefined;
  }

  async getRequestsByUser(userId: number): Promise<Request[]> {
    return await db.select().from(requests).where(eq(requests.userId, userId)).orderBy(desc(requests.createdAt));
  }

  async getAllActiveRequests(): Promise<(Request & { user: Pick<User, "id" | "name" | "role" | "city" | "country"> })[]> {
    const result = await db
      .select({
        id: requests.id,
        userId: requests.userId,
        title: requests.title,
        description: requests.description,
        categories: requests.categories,
        estimatedValue: requests.estimatedValue,
        isRemoteFriendly: requests.isRemoteFriendly,
        city: requests.city,
        country: requests.country,
        active: requests.active,
        createdAt: requests.createdAt,
        updatedAt: requests.updatedAt,
        user: {
          id: users.id,
          name: users.name,
          role: users.role,
          city: users.city,
          country: users.country,
        },
      })
      .from(requests)
      .innerJoin(users, eq(requests.userId, users.id))
      .where(eq(requests.active, true))
      .orderBy(desc(requests.createdAt));
    
    return result as any;
  }

  async createRequest(request: InsertRequest): Promise<Request> {
    const [newRequest] = await db.insert(requests).values(request).returning();
    return newRequest;
  }

  async updateRequest(id: number, data: Partial<Request>): Promise<Request | undefined> {
    const [request] = await db.update(requests).set({ ...data, updatedAt: new Date() }).where(eq(requests.id, id)).returning();
    return request || undefined;
  }

  async deleteRequest(id: number): Promise<void> {
    await db.delete(requests).where(eq(requests.id, id));
  }

  async getAllRequests(): Promise<(Request & { user?: { name: string } })[]> {
    const result = await db
      .select({
        id: requests.id,
        userId: requests.userId,
        title: requests.title,
        description: requests.description,
        categories: requests.categories,
        estimatedValue: requests.estimatedValue,
        isRemoteFriendly: requests.isRemoteFriendly,
        city: requests.city,
        country: requests.country,
        active: requests.active,
        createdAt: requests.createdAt,
        updatedAt: requests.updatedAt,
        user: {
          name: users.name,
        },
      })
      .from(requests)
      .innerJoin(users, eq(requests.userId, users.id))
      .orderBy(desc(requests.createdAt));
    
    return result as any;
  }

  // Barter Proposals
  async getBarterProposal(id: number): Promise<BarterProposal | undefined> {
    const [proposal] = await db.select().from(barterProposals).where(eq(barterProposals.id, id));
    return proposal || undefined;
  }

  async getBarterProposalWithDetails(id: number): Promise<any> {
    const [proposal] = await db.select().from(barterProposals).where(eq(barterProposals.id, id));
    if (!proposal) return undefined;

    const [initiator] = await db.select({
      id: users.id,
      name: users.name,
      role: users.role,
      email: users.email,
    }).from(users).where(eq(users.id, proposal.initiatorId));

    const [recipient] = await db.select({
      id: users.id,
      name: users.name,
      role: users.role,
      email: users.email,
    }).from(users).where(eq(users.id, proposal.recipientId));

    let initiatorOffer, initiatorRequest, recipientOffer, recipientRequest;

    if (proposal.initiatorOfferId) {
      const [offer] = await db.select({
        id: offers.id,
        title: offers.title,
        description: offers.description,
        categories: offers.categories,
      }).from(offers).where(eq(offers.id, proposal.initiatorOfferId));
      initiatorOffer = offer;
    }

    if (proposal.initiatorRequestId) {
      const [request] = await db.select({
        id: requests.id,
        title: requests.title,
        description: requests.description,
        categories: requests.categories,
      }).from(requests).where(eq(requests.id, proposal.initiatorRequestId));
      initiatorRequest = request;
    }

    if (proposal.recipientOfferId) {
      const [offer] = await db.select({
        id: offers.id,
        title: offers.title,
        description: offers.description,
        categories: offers.categories,
      }).from(offers).where(eq(offers.id, proposal.recipientOfferId));
      recipientOffer = offer;
    }

    if (proposal.recipientRequestId) {
      const [request] = await db.select({
        id: requests.id,
        title: requests.title,
        description: requests.description,
        categories: requests.categories,
      }).from(requests).where(eq(requests.id, proposal.recipientRequestId));
      recipientRequest = request;
    }

    const proposalMessages = await this.getMessagesByProposal(id);

    return {
      ...proposal,
      initiator,
      recipient,
      initiatorOffer,
      initiatorRequest,
      recipientOffer,
      recipientRequest,
      messages: proposalMessages,
    };
  }

  async getBarterProposalsByUser(userId: number): Promise<any[]> {
    const proposalsList = await db
      .select()
      .from(barterProposals)
      .where(
        or(
          eq(barterProposals.initiatorId, userId),
          eq(barterProposals.recipientId, userId)
        )
      )
      .orderBy(desc(barterProposals.createdAt));

    const results = await Promise.all(
      proposalsList.map(async (proposal) => {
        const [initiator] = await db.select({
          id: users.id,
          name: users.name,
          role: users.role,
        }).from(users).where(eq(users.id, proposal.initiatorId));

        const [recipient] = await db.select({
          id: users.id,
          name: users.name,
          role: users.role,
        }).from(users).where(eq(users.id, proposal.recipientId));

        let initiatorOffer, recipientOffer;

        if (proposal.initiatorOfferId) {
          const [offer] = await db.select({
            id: offers.id,
            title: offers.title,
          }).from(offers).where(eq(offers.id, proposal.initiatorOfferId));
          initiatorOffer = offer;
        }

        if (proposal.recipientOfferId) {
          const [offer] = await db.select({
            id: offers.id,
            title: offers.title,
          }).from(offers).where(eq(offers.id, proposal.recipientOfferId));
          recipientOffer = offer;
        }

        return {
          ...proposal,
          initiator,
          recipient,
          initiatorOffer,
          recipientOffer,
        };
      })
    );

    return results;
  }

  async createBarterProposal(proposal: InsertBarterProposal): Promise<BarterProposal> {
    const [newProposal] = await db.insert(barterProposals).values(proposal).returning();
    return newProposal;
  }

  async updateBarterProposal(id: number, data: Partial<BarterProposal>): Promise<BarterProposal | undefined> {
    const [proposal] = await db.update(barterProposals).set({ ...data, updatedAt: new Date() }).where(eq(barterProposals.id, id)).returning();
    return proposal || undefined;
  }

  async getAllBarterProposals(): Promise<any[]> {
    const proposalsList = await db
      .select()
      .from(barterProposals)
      .orderBy(desc(barterProposals.createdAt));

    const results = await Promise.all(
      proposalsList.map(async (proposal) => {
        const [initiator] = await db.select({
          name: users.name,
        }).from(users).where(eq(users.id, proposal.initiatorId));

        const [recipient] = await db.select({
          name: users.name,
        }).from(users).where(eq(users.id, proposal.recipientId));

        return {
          ...proposal,
          initiator,
          recipient,
        };
      })
    );

    return results;
  }

  // Messages
  async getMessagesByProposal(proposalId: number): Promise<(Message & { sender: Pick<User, "id" | "name"> })[]> {
    const messagesList = await db
      .select()
      .from(messages)
      .where(eq(messages.barterProposalId, proposalId))
      .orderBy(messages.createdAt);

    const results = await Promise.all(
      messagesList.map(async (msg) => {
        const [sender] = await db.select({
          id: users.id,
          name: users.name,
        }).from(users).where(eq(users.id, msg.senderId));

        return {
          ...msg,
          sender,
        };
      })
    );

    return results;
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }

  async createMessageWithSender(message: InsertMessage): Promise<Message & { sender: Pick<User, "id" | "name"> }> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    const [sender] = await db.select({
      id: users.id,
      name: users.name,
    }).from(users).where(eq(users.id, message.senderId));
    
    return {
      ...newMessage,
      sender,
    };
  }

  // Reviews
  async getReviewsByUser(userId: number): Promise<(Review & { reviewer: Pick<User, "id" | "name"> })[]> {
    const reviewsList = await db
      .select()
      .from(reviews)
      .where(eq(reviews.revieweeId, userId))
      .orderBy(desc(reviews.createdAt));

    const results = await Promise.all(
      reviewsList.map(async (review) => {
        const [reviewer] = await db.select({
          id: users.id,
          name: users.name,
        }).from(users).where(eq(users.id, review.reviewerId));

        return {
          ...review,
          reviewer,
        };
      })
    );

    return results;
  }

  async getReviewForProposal(proposalId: number, reviewerId: number): Promise<Review | undefined> {
    const [review] = await db
      .select()
      .from(reviews)
      .where(and(
        eq(reviews.barterProposalId, proposalId),
        eq(reviews.reviewerId, reviewerId)
      ));
    return review || undefined;
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  async getUserRating(userId: number): Promise<{ averageRating: number; totalReviews: number }> {
    const userReviews = await db
      .select()
      .from(reviews)
      .where(eq(reviews.revieweeId, userId));

    if (userReviews.length === 0) {
      return { averageRating: 0, totalReviews: 0 };
    }

    const totalRating = userReviews.reduce((sum, r) => sum + r.rating, 0);
    const averageRating = totalRating / userReviews.length;

    return {
      averageRating: Math.round(averageRating * 10) / 10,
      totalReviews: userReviews.length,
    };
  }

  async createNotification(data: InsertNotification): Promise<Notification> {
    const [notif] = await db.insert(notifications).values(data).returning();
    return notif;
  }

  async getNotificationsForUser(userId: number, limit = 50): Promise<Notification[]> {
    return db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(limit);
  }

  async getUnreadCount(userId: number): Promise<number> {
    const [row] = await db
      .select({ cnt: count() })
      .from(notifications)
      .where(and(eq(notifications.userId, userId), eq(notifications.read, false)));
    return row?.cnt ?? 0;
  }

  async markNotificationRead(id: number, userId: number): Promise<void> {
    await db
      .update(notifications)
      .set({ read: true })
      .where(and(eq(notifications.id, id), eq(notifications.userId, userId)));
  }

  async markAllNotificationsRead(userId: number): Promise<void> {
    await db
      .update(notifications)
      .set({ read: true })
      .where(eq(notifications.userId, userId));
  }
}

export const storage = new DatabaseStorage();
