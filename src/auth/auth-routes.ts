import { Router, Request, Response } from "express";
import { generateNonce, verifyWalletSignature, createSession, getSession, deleteSession } from "./wallet-auth.js";

const router = Router();

// Generate nonce for wallet signature
router.get("/auth/nonce", (_req: Request, res: Response) => {
  const nonce = generateNonce();
  res.json({ 
    success: true, 
    nonce,
    message: `Sign this message to authenticate with WC Prediction Arena.\n\nNonce: ${nonce}\nTimestamp: ${new Date().toISOString()}`
  });
});

// Verify wallet signature and create session
router.post("/auth/verify", async (req: Request, res: Response) => {
  const { address, message, signature, username } = req.body;
  
  if (!address || !message || !signature) {
    res.status(400).json({ 
      success: false, 
      error: "Missing required fields: address, message, signature" 
    });
    return;
  }
  
  // Verify signature
  const isValid = await verifyWalletSignature(address, message, signature);
  
  if (!isValid) {
    res.status(401).json({ 
      success: false, 
      error: "Invalid signature" 
    });
    return;
  }
  
  // Create session
  const displayName = username || `${address.slice(0, 6)}...${address.slice(-4)}`;
  const sessionId = createSession(address, displayName);
  
  res.json({ 
    success: true, 
    sessionId,
    address,
    username: displayName,
    expiresIn: "24h"
  });
});

// Get current session info
router.get("/auth/session", (req: Request, res: Response) => {
  const sessionId = req.headers.authorization?.replace("Bearer ", "");
  
  if (!sessionId) {
    res.status(401).json({ 
      success: false, 
      error: "No session provided" 
    });
    return;
  }
  
  const session = getSession(sessionId);
  
  if (!session) {
    res.status(401).json({ 
      success: false, 
      error: "Invalid or expired session" 
    });
    return;
  }
  
  res.json({ 
    success: true, 
    session: {
      address: session.address,
      username: session.username,
      createdAt: session.createdAt,
      expiresAt: session.expiresAt
    }
  });
});

// Logout
router.post("/auth/logout", (req: Request, res: Response) => {
  const sessionId = req.headers.authorization?.replace("Bearer ", "");
  
  if (!sessionId) {
    res.status(400).json({ 
      success: false, 
      error: "No session provided" 
    });
    return;
  }
  
  deleteSession(sessionId);
  
  res.json({ 
    success: true, 
    message: "Logged out successfully" 
  });
});

export default router;
