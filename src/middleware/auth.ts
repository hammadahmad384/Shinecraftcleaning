import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { adminUsers, users } from '../db/schema.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: typeof users.$inferSelect;
  isAdmin?: boolean;
}

export async function syncFirebaseUser(uid: string, email: string, displayName?: string) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName || null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName: displayName || null,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Failed to sync Firebase user:', error);
    throw new Error('User synchronization failed.', { cause: error });
  }
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing Bearer token' });
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;
    const email = (decodedToken.email || '').toLowerCase();
    req.dbUser = await syncFirebaseUser(decodedToken.uid, email, decodedToken.name);
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  await requireAuth(req, res, async () => {
    try {
      const email = (req.user?.email || '').toLowerCase();
      if (!email) {
        return res.status(403).json({ error: 'Forbidden: Account email required' });
      }

      const existingAdmins = await db.select().from(adminUsers);
      // Bootstrap: if no admin has been provisioned yet, allow configured OWNER_EMAIL or initial sign-in email
      const configuredOwner = (process.env.OWNER_ADMIN_EMAIL || '').trim().toLowerCase();

      if (existingAdmins.length === 0 && (!configuredOwner || configuredOwner === email)) {
        await db
          .insert(adminUsers)
          .values({
            uid: req.user!.uid,
            email,
            role: 'super_admin',
            isActive: true,
          })
          .onConflictDoNothing();
        req.isAdmin = true;
        return next();
      }

      const matched = existingAdmins.find(
        (a) => a.isActive && (a.email.toLowerCase() === email || a.uid === req.user!.uid)
      );
      if (!matched) {
        return res.status(403).json({ error: 'Forbidden: Administrator access required' });
      }

      if (!matched.uid) {
        await db
          .update(adminUsers)
          .set({ uid: req.user!.uid })
          .where(eq(adminUsers.id, matched.id));
      }

      req.isAdmin = true;
      next();
    } catch (error) {
      console.error('Admin verification failed:', error);
      return res.status(500).json({ error: 'Failed to verify administrator permissions' });
    }
  });
};
