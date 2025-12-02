import { WebSocketServer, WebSocket } from "ws";
import type { Server } from "http";
import type { Express } from "express";
import { randomBytes, createHmac } from "crypto";
import { storage } from "./storage";
import { log } from "./index";

interface AuthenticatedClient {
  userId: number;
  ws: WebSocket;
  proposalIds: Set<number>;
}

const clients: Map<string, AuthenticatedClient> = new Map();

// Token storage with expiration (tokens valid for 60 seconds)
const TOKEN_EXPIRY_MS = 60 * 1000;
const validTokens: Map<string, { userId: number; expires: number }> = new Map();

// Clean up expired tokens periodically
setInterval(() => {
  const now = Date.now();
  for (const [token, data] of validTokens.entries()) {
    if (data.expires < now) {
      validTokens.delete(token);
    }
  }
}, 30 * 1000); // Clean every 30 seconds

// Generate a secure token for WebSocket authentication
// This is called from an authenticated REST endpoint
export function generateWebSocketToken(userId: number): string {
  const secret = process.env.SESSION_SECRET || "fallback-secret";
  const random = randomBytes(32).toString("hex");
  const timestamp = Date.now().toString();
  const data = `${userId}:${random}:${timestamp}`;
  const signature = createHmac("sha256", secret).update(data).digest("hex");
  const token = `${data}:${signature}`;
  
  // Store token with expiration
  validTokens.set(token, {
    userId,
    expires: Date.now() + TOKEN_EXPIRY_MS,
  });
  
  return token;
}

// Verify and consume a WebSocket token (one-time use)
function verifyWebSocketToken(token: string): number | null {
  const tokenData = validTokens.get(token);
  if (!tokenData) return null;
  
  // Check expiration
  if (tokenData.expires < Date.now()) {
    validTokens.delete(token);
    return null;
  }
  
  // Verify HMAC signature
  const secret = process.env.SESSION_SECRET || "fallback-secret";
  const parts = token.split(":");
  if (parts.length !== 4) return null;
  
  const [userId, random, timestamp, signature] = parts;
  const data = `${userId}:${random}:${timestamp}`;
  const expectedSignature = createHmac("sha256", secret).update(data).digest("hex");
  
  if (signature !== expectedSignature) {
    validTokens.delete(token);
    return null;
  }
  
  // Consume the token (one-time use)
  validTokens.delete(token);
  return tokenData.userId;
}

export function setupWebSocket(httpServer: Server, app: Express) {
  const wss = new WebSocketServer({ 
    server: httpServer, 
    path: "/ws" 
  });

  wss.on("connection", async (ws, req) => {
    const clientId = randomBytes(8).toString("hex");
    log(`WebSocket client connected: ${clientId}`, "websocket");

    ws.on("message", async (data) => {
      try {
        const message = JSON.parse(data.toString());
        await handleMessage(clientId, ws, message);
      } catch (error) {
        console.error("WebSocket message error:", error);
        ws.send(JSON.stringify({ type: "error", message: "Invalid message format" }));
      }
    });

    ws.on("close", () => {
      clients.delete(clientId);
      log(`WebSocket client disconnected: ${clientId}`, "websocket");
    });

    ws.on("error", (error) => {
      console.error("WebSocket error:", error);
      clients.delete(clientId);
    });
  });

  log("WebSocket server initialized on /ws", "websocket");
  return wss;
}

async function handleMessage(clientId: string, ws: WebSocket, message: any) {
  switch (message.type) {
    case "auth":
      // Authenticate using a token from the REST API
      if (!message.token) {
        ws.send(JSON.stringify({ type: "error", message: "Token required" }));
        return;
      }
      
      const userId = verifyWebSocketToken(message.token);
      if (userId !== null) {
        clients.set(clientId, {
          userId,
          ws,
          proposalIds: new Set(),
        });
        ws.send(JSON.stringify({ type: "auth_success", userId }));
        log(`Client ${clientId} authenticated as user ${userId}`, "websocket");
      } else {
        ws.send(JSON.stringify({ type: "error", message: "Invalid or expired token" }));
      }
      break;

    case "subscribe_proposal":
      const client = clients.get(clientId);
      if (!client) {
        ws.send(JSON.stringify({ type: "error", message: "Not authenticated" }));
        return;
      }

      if (message.proposalId) {
        // Verify user is actually part of this proposal in the database
        const proposal = await storage.getBarterProposal(message.proposalId);
        if (proposal && (proposal.initiatorId === client.userId || proposal.recipientId === client.userId)) {
          client.proposalIds.add(message.proposalId);
          ws.send(JSON.stringify({ 
            type: "subscribed", 
            proposalId: message.proposalId 
          }));
          log(`Client ${clientId} subscribed to proposal ${message.proposalId}`, "websocket");
        } else {
          ws.send(JSON.stringify({ 
            type: "error", 
            message: "Not authorized to subscribe to this proposal" 
          }));
        }
      }
      break;

    case "unsubscribe_proposal":
      const clientToUnsub = clients.get(clientId);
      if (clientToUnsub && message.proposalId) {
        clientToUnsub.proposalIds.delete(message.proposalId);
        ws.send(JSON.stringify({ 
          type: "unsubscribed", 
          proposalId: message.proposalId 
        }));
      }
      break;

    case "typing":
      const typingClient = clients.get(clientId);
      if (typingClient && message.proposalId) {
        // Verify user is part of this proposal before broadcasting
        const proposal = await storage.getBarterProposal(message.proposalId);
        if (proposal && (proposal.initiatorId === typingClient.userId || proposal.recipientId === typingClient.userId)) {
          broadcastToProposal(message.proposalId, {
            type: "typing",
            userId: typingClient.userId,
            proposalId: message.proposalId,
          }, typingClient.userId);
        }
      }
      break;

    case "stop_typing":
      const stopTypingClient = clients.get(clientId);
      if (stopTypingClient && message.proposalId) {
        const proposal = await storage.getBarterProposal(message.proposalId);
        if (proposal && (proposal.initiatorId === stopTypingClient.userId || proposal.recipientId === stopTypingClient.userId)) {
          broadcastToProposal(message.proposalId, {
            type: "stop_typing",
            userId: stopTypingClient.userId,
            proposalId: message.proposalId,
          }, stopTypingClient.userId);
        }
      }
      break;

    default:
      ws.send(JSON.stringify({ type: "error", message: "Unknown message type" }));
  }
}

export function broadcastToProposal(proposalId: number, data: any, excludeUserId?: number) {
  clients.forEach((client, clientId) => {
    if (client.proposalIds.has(proposalId) && client.ws.readyState === WebSocket.OPEN) {
      if (excludeUserId === undefined || client.userId !== excludeUserId) {
        client.ws.send(JSON.stringify(data));
      }
    }
  });
}

export function broadcastToUser(userId: number, data: any) {
  clients.forEach((client, clientId) => {
    if (client.userId === userId && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify(data));
    }
  });
}

export function notifyNewProposal(recipientId: number, proposal: any) {
  broadcastToUser(recipientId, {
    type: "new_proposal",
    proposal,
  });
}

export function notifyProposalUpdate(userId: number, proposal: any) {
  broadcastToUser(userId, {
    type: "proposal_update",
    proposal,
  });
}
