import { Ed25519Keypair } from "@mysten/sui/keypairs/ed25519";
import { verifyPersonalMessageSignature } from "@mysten/sui/verify";

interface WalletSession {
  address: string;
  username: string;
  createdAt: Date;
  expiresAt: Date;
}

// In-memory session store (could use Redis/MemWal in production)
const sessions = new Map<string, WalletSession>();

// Generate a random nonce for wallet signature verification
export function generateNonce(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Buffer.from(array).toString("base64");
}

// Verify a Sui wallet signature
export async function verifyWalletSignature(
  address: string,
  message: string,
  signature: string
): Promise<boolean> {
  try {
    const messageBytes = new TextEncoder().encode(message);
    const publicKey = await verifyPersonalMessageSignature(messageBytes, signature);
    const recoveredAddress = publicKey.toSuiAddress();
    return recoveredAddress === address;
  } catch (error) {
    console.error("Signature verification failed:", error);
    return false;
  }
}

// Create a new session
export function createSession(address: string, username: string): string {
  const sessionId = generateNonce();
  const session: WalletSession = {
    address,
    username,
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
  };
  
  sessions.set(sessionId, session);
  return sessionId;
}

// Get session by ID
export function getSession(sessionId: string): WalletSession | null {
  const session = sessions.get(sessionId);
  
  if (!session) return null;
  
  // Check if expired
  if (new Date() > session.expiresAt) {
    sessions.delete(sessionId);
    return null;
  }
  
  return session;
}

// Delete session
export function deleteSession(sessionId: string): boolean {
  return sessions.delete(sessionId);
}

// Get all active sessions (for debugging)
export function getActiveSessions(): number {
  return sessions.size;
}
