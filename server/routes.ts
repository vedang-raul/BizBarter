import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { 
  insertOfferSchema, 
  insertRequestSchema, 
  insertBarterProposalSchema,
  insertMessageSchema,
  insertReviewSchema 
} from "@shared/schema";
import { z } from "zod";
import { fromZodError } from "zod-validation-error";
import { notifyNewProposal, notifyProposalUpdate, broadcastToProposal, generateWebSocketToken } from "./websocket";
import { findMatches, getMatchingSummary } from "./matching";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup authentication routes
  setupAuth(app);

  // Middleware to check if user is authenticated
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).send("Unauthorized");
    }
    next();
  };

  // Middleware to check if user is admin
  const requireAdmin = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated() || !req.user?.isAdmin) {
      return res.status(403).send("Forbidden");
    }
    next();
  };

  // ===== USER PROFILE =====

  const updateProfileSchema = z.object({
    name: z.string().min(2).optional(),
    email: z.string().email().optional(),
    companyName: z.string().optional().nullable(),
    role: z.string().optional().nullable(),
    about: z.string().optional().nullable(),
    skills: z.string().optional().nullable(),
    city: z.string().optional().nullable(),
    country: z.string().optional().nullable(),
    website: z.string().optional().nullable(),
    linkedin: z.string().optional().nullable(),
  });

  app.patch("/api/user", requireAuth, async (req, res) => {
    try {
      const parsed = updateProfileSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: fromZodError(parsed.error).message });
      }

      if (parsed.data.email) {
        const existing = await storage.getUserByEmail(parsed.data.email);
        if (existing && existing.id !== req.user!.id) {
          return res.status(400).json({ message: "Email is already in use" });
        }
      }

      const updated = await storage.updateUser(req.user!.id, parsed.data);
      if (!updated) return res.status(404).send("User not found");

      const { password, ...safe } = updated;
      res.json(safe);
    } catch (error) {
      console.error("Failed to update profile:", error);
      res.status(500).send("Failed to update profile");
    }
  });

  app.patch("/api/user/password", requireAuth, async (req, res) => {
    try {
      const schema = z.object({
        currentPassword: z.string().min(1, "Current password is required"),
        newPassword: z.string().min(6, "New password must be at least 6 characters"),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: fromZodError(parsed.error).message });
      }

      const { hashPassword, comparePasswords } = await import("./auth");
      const user = await storage.getUser(req.user!.id);
      if (!user) return res.status(404).send("User not found");

      const ok = await comparePasswords(parsed.data.currentPassword, user.password);
      if (!ok) return res.status(400).json({ message: "Current password is incorrect" });

      const newHash = await hashPassword(parsed.data.newPassword);
      await storage.updateUser(user.id, { password: newHash });
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to change password:", error);
      res.status(500).send("Failed to change password");
    }
  });

  // ===== WEBSOCKET TOKEN =====
  
  // Get a short-lived token for WebSocket authentication
  app.get("/api/ws-token", requireAuth, async (req, res) => {
    try {
      const token = generateWebSocketToken(req.user!.id);
      res.json({ token });
    } catch (error) {
      res.status(500).send("Failed to generate token");
    }
  });

  // ===== OFFERS ROUTES =====

  // Get user's own offers
  app.get("/api/offers", requireAuth, async (req, res) => {
    try {
      const offers = await storage.getOffersByUser(req.user!.id);
      res.json(offers);
    } catch (error) {
      console.error("Failed to fetch offers:", error);
      res.status(500).send("Failed to fetch offers");
    }
  });

  // Get community offers (all active offers from other users)
  app.get("/api/offers/community", requireAuth, async (req, res) => {
    try {
      const offers = await storage.getAllActiveOffers();
      res.json(offers);
    } catch (error) {
      res.status(500).send("Failed to fetch community offers");
    }
  });

  // Create offer
  app.post("/api/offers", requireAuth, async (req, res) => {
    try {
      const validationResult = insertOfferSchema.safeParse({
        ...req.body,
        userId: req.user!.id,
      });
      
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: fromZodError(validationResult.error).message 
        });
      }
      
      const offer = await storage.createOffer(validationResult.data);
      res.status(201).json(offer);
    } catch (error) {
      console.error("Failed to create offer:", error);
      res.status(500).send("Failed to create offer");
    }
  });

  // Update offer
  app.patch("/api/offers/:id", requireAuth, async (req, res) => {
    try {
      const offerId = parseInt(req.params.id);
      const offer = await storage.getOffer(offerId);
      
      if (!offer) {
        return res.status(404).send("Offer not found");
      }
      
      if (offer.userId !== req.user!.id && !req.user!.isAdmin) {
        return res.status(403).send("Forbidden");
      }
      
      const updatedOffer = await storage.updateOffer(offerId, req.body);
      res.json(updatedOffer);
    } catch (error) {
      res.status(500).send("Failed to update offer");
    }
  });

  // Delete offer
  app.delete("/api/offers/:id", requireAuth, async (req, res) => {
    try {
      const offerId = parseInt(req.params.id);
      const offer = await storage.getOffer(offerId);
      
      if (!offer) {
        return res.status(404).send("Offer not found");
      }
      
      if (offer.userId !== req.user!.id && !req.user!.isAdmin) {
        return res.status(403).send("Forbidden");
      }
      
      await storage.deleteOffer(offerId);
      res.sendStatus(204);
    } catch (error) {
      res.status(500).send("Failed to delete offer");
    }
  });

  // ===== REQUESTS ROUTES =====

  // Get user's own requests
  app.get("/api/requests", requireAuth, async (req, res) => {
    try {
      const requests = await storage.getRequestsByUser(req.user!.id);
      res.json(requests);
    } catch (error) {
      console.error("Failed to fetch requests:", error);
      res.status(500).send("Failed to fetch requests");
    }
  });

  // Get community requests (all active requests from other users)
  app.get("/api/requests/community", requireAuth, async (req, res) => {
    try {
      const requests = await storage.getAllActiveRequests();
      res.json(requests);
    } catch (error) {
      res.status(500).send("Failed to fetch community requests");
    }
  });

  // Create request
  app.post("/api/requests", requireAuth, async (req, res) => {
    try {
      const validationResult = insertRequestSchema.safeParse({
        ...req.body,
        userId: req.user!.id,
      });
      
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: fromZodError(validationResult.error).message 
        });
      }
      
      const request = await storage.createRequest(validationResult.data);
      res.status(201).json(request);
    } catch (error) {
      console.error("Failed to create request:", error);
      res.status(500).send("Failed to create request");
    }
  });

  // Update request
  app.patch("/api/requests/:id", requireAuth, async (req, res) => {
    try {
      const requestId = parseInt(req.params.id);
      const request = await storage.getRequest(requestId);
      
      if (!request) {
        return res.status(404).send("Request not found");
      }
      
      if (request.userId !== req.user!.id && !req.user!.isAdmin) {
        return res.status(403).send("Forbidden");
      }
      
      const updatedRequest = await storage.updateRequest(requestId, req.body);
      res.json(updatedRequest);
    } catch (error) {
      res.status(500).send("Failed to update request");
    }
  });

  // Delete request
  app.delete("/api/requests/:id", requireAuth, async (req, res) => {
    try {
      const requestId = parseInt(req.params.id);
      const request = await storage.getRequest(requestId);
      
      if (!request) {
        return res.status(404).send("Request not found");
      }
      
      if (request.userId !== req.user!.id && !req.user!.isAdmin) {
        return res.status(403).send("Forbidden");
      }
      
      await storage.deleteRequest(requestId);
      res.sendStatus(204);
    } catch (error) {
      res.status(500).send("Failed to delete request");
    }
  });

  // ===== BARTER PROPOSALS ROUTES =====

  // Get user's barter proposals
  app.get("/api/barter-proposals", requireAuth, async (req, res) => {
    try {
      const proposals = await storage.getBarterProposalsByUser(req.user!.id);
      res.json(proposals);
    } catch (error) {
      res.status(500).send("Failed to fetch barter proposals");
    }
  });

  // Get single barter proposal with details
  app.get("/api/barter-proposals/:id", requireAuth, async (req, res) => {
    try {
      const proposalId = parseInt(req.params.id);
      const proposal = await storage.getBarterProposalWithDetails(proposalId);
      
      if (!proposal) {
        return res.status(404).send("Barter proposal not found");
      }
      
      // Only allow initiator or recipient to view
      if (proposal.initiatorId !== req.user!.id && proposal.recipientId !== req.user!.id && !req.user!.isAdmin) {
        return res.status(403).send("Forbidden");
      }
      
      res.json(proposal);
    } catch (error) {
      res.status(500).send("Failed to fetch barter proposal");
    }
  });

  // Create barter proposal
  app.post("/api/barter-proposals", requireAuth, async (req, res) => {
    try {
      const validationResult = insertBarterProposalSchema.safeParse({
        ...req.body,
        initiatorId: req.user!.id,
        status: "PENDING",
      });
      
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: fromZodError(validationResult.error).message 
        });
      }
      
      const proposal = await storage.createBarterProposal(validationResult.data);
      
      // Notify recipient via WebSocket
      notifyNewProposal(proposal.recipientId, proposal);
      
      res.status(201).json(proposal);
    } catch (error) {
      console.error("Failed to create barter proposal:", error);
      res.status(500).send("Failed to create barter proposal");
    }
  });

  // Update barter proposal status
  app.patch("/api/barter-proposals/:id", requireAuth, async (req, res) => {
    try {
      const proposalId = parseInt(req.params.id);
      const proposal = await storage.getBarterProposal(proposalId);
      
      if (!proposal) {
        return res.status(404).send("Barter proposal not found");
      }
      
      // Only allow initiator or recipient to update
      if (proposal.initiatorId !== req.user!.id && proposal.recipientId !== req.user!.id && !req.user!.isAdmin) {
        return res.status(403).send("Forbidden");
      }
      
      const updatedProposal = await storage.updateBarterProposal(proposalId, req.body);
      
      // Notify both parties via WebSocket
      const otherUserId = req.user!.id === proposal.initiatorId 
        ? proposal.recipientId 
        : proposal.initiatorId;
      notifyProposalUpdate(otherUserId, updatedProposal);
      
      res.json(updatedProposal);
    } catch (error) {
      res.status(500).send("Failed to update barter proposal");
    }
  });

  // ===== MESSAGES ROUTES =====

  // Create message in a barter proposal
  app.post("/api/barter-proposals/:id/messages", requireAuth, async (req, res) => {
    try {
      const proposalId = parseInt(req.params.id);
      const proposal = await storage.getBarterProposal(proposalId);
      
      if (!proposal) {
        return res.status(404).send("Barter proposal not found");
      }
      
      // Only allow initiator or recipient to send messages
      if (proposal.initiatorId !== req.user!.id && proposal.recipientId !== req.user!.id) {
        return res.status(403).send("Forbidden");
      }
      
      const message = await storage.createMessageWithSender({
        barterProposalId: proposalId,
        senderId: req.user!.id,
        content: req.body.content,
      });
      
      // Broadcast message to all clients subscribed to this proposal
      broadcastToProposal(proposalId, {
        type: "new_message",
        message,
      });
      
      res.status(201).json(message);
    } catch (error) {
      res.status(500).send("Failed to create message");
    }
  });

  // ===== REVIEWS ROUTES =====

  // Get reviews for a user
  app.get("/api/users/:id/reviews", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const reviews = await storage.getReviewsByUser(userId);
      res.json(reviews);
    } catch (error) {
      res.status(500).send("Failed to fetch reviews");
    }
  });

  // Get user rating
  app.get("/api/users/:id/rating", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const rating = await storage.getUserRating(userId);
      res.json(rating);
    } catch (error) {
      res.status(500).send("Failed to fetch rating");
    }
  });

  // Check if user has already reviewed a completed barter
  app.get("/api/barter-proposals/:id/my-review", requireAuth, async (req, res) => {
    try {
      const proposalId = parseInt(req.params.id);
      const review = await storage.getReviewForProposal(proposalId, req.user!.id);
      res.json(review || null);
    } catch (error) {
      res.status(500).send("Failed to fetch review");
    }
  });

  // Submit a review for a completed barter
  app.post("/api/barter-proposals/:id/reviews", requireAuth, async (req, res) => {
    try {
      const proposalId = parseInt(req.params.id);
      const proposal = await storage.getBarterProposal(proposalId);
      
      if (!proposal) {
        return res.status(404).send("Barter proposal not found");
      }
      
      // Only allow initiator or recipient to review
      if (proposal.initiatorId !== req.user!.id && proposal.recipientId !== req.user!.id) {
        return res.status(403).send("Forbidden");
      }
      
      // Only allow reviews for completed barters
      if (proposal.status !== "COMPLETED") {
        return res.status(400).send("Can only review completed barters");
      }
      
      // Check if already reviewed
      const existingReview = await storage.getReviewForProposal(proposalId, req.user!.id);
      if (existingReview) {
        return res.status(400).send("You have already reviewed this barter");
      }
      
      // Determine the reviewee (the other party)
      const revieweeId = req.user!.id === proposal.initiatorId 
        ? proposal.recipientId 
        : proposal.initiatorId;
      
      const validationResult = insertReviewSchema.safeParse({
        barterProposalId: proposalId,
        reviewerId: req.user!.id,
        revieweeId,
        rating: req.body.rating,
        comment: req.body.comment,
      });
      
      if (!validationResult.success) {
        return res.status(400).json({ 
          message: fromZodError(validationResult.error).message 
        });
      }
      
      // Validate rating is between 1 and 5
      if (validationResult.data.rating < 1 || validationResult.data.rating > 5) {
        return res.status(400).send("Rating must be between 1 and 5");
      }
      
      const review = await storage.createReview(validationResult.data);
      res.status(201).json(review);
    } catch (error) {
      console.error("Failed to create review:", error);
      res.status(500).send("Failed to create review");
    }
  });

  // ===== MATCHING ROUTES =====

  // Get barter matches for current user
  app.get("/api/matches", requireAuth, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const matches = await findMatches(req.user!.id, limit);
      res.json(matches);
    } catch (error) {
      console.error("Failed to find matches:", error);
      res.status(500).send("Failed to find matches");
    }
  });

  // Get matching summary for current user
  app.get("/api/matches/summary", requireAuth, async (req, res) => {
    try {
      const summary = await getMatchingSummary(req.user!.id);
      res.json(summary);
    } catch (error) {
      console.error("Failed to get matching summary:", error);
      res.status(500).send("Failed to get matching summary");
    }
  });

  // ===== ADMIN ROUTES =====

  app.get("/api/admin/users", requireAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      res.status(500).send("Failed to fetch users");
    }
  });

  app.get("/api/admin/offers", requireAdmin, async (req, res) => {
    try {
      const offers = await storage.getAllOffers();
      res.json(offers);
    } catch (error) {
      res.status(500).send("Failed to fetch offers");
    }
  });

  app.get("/api/admin/requests", requireAdmin, async (req, res) => {
    try {
      const requests = await storage.getAllRequests();
      res.json(requests);
    } catch (error) {
      res.status(500).send("Failed to fetch requests");
    }
  });

  app.get("/api/admin/proposals", requireAdmin, async (req, res) => {
    try {
      const proposals = await storage.getAllBarterProposals();
      res.json(proposals);
    } catch (error) {
      res.status(500).send("Failed to fetch proposals");
    }
  });

  return httpServer;
}
