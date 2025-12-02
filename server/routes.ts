import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { 
  insertOfferSchema, 
  insertRequestSchema, 
  insertBarterProposalSchema,
  insertMessageSchema 
} from "@shared/schema";
import { z } from "zod";
import { fromZodError } from "zod-validation-error";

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
      
      const message = await storage.createMessage({
        barterProposalId: proposalId,
        senderId: req.user!.id,
        content: req.body.content,
      });
      res.status(201).json(message);
    } catch (error) {
      res.status(500).send("Failed to create message");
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
