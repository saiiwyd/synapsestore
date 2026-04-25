import { eq } from "drizzle-orm";
import { db, usersTable, walletsTable, transactionsTable } from "@workspace/db";
import { clerkClient } from "@clerk/express";

const STARTER_BALANCE = 1000;

export interface EnsuredUser {
  id: string;
  email: string | null;
  displayName: string | null;
  balance: number;
}

/**
 * Idempotent: ensure a row exists in `users` and `wallets` for the given Clerk userId.
 * On first call we credit a starter NIT-Coin balance + log a "Welcome bonus" transaction.
 * Returns the user with their current wallet balance.
 */
export async function ensureUser(userId: string): Promise<EnsuredUser> {
  const existing = await db
    .select({
      id: usersTable.id,
      email: usersTable.email,
      displayName: usersTable.displayName,
      balance: walletsTable.balance,
    })
    .from(usersTable)
    .leftJoin(walletsTable, eq(walletsTable.userId, usersTable.id))
    .where(eq(usersTable.id, userId))
    .limit(1);

  if (existing.length > 0 && existing[0].balance !== null) {
    return {
      id: existing[0].id,
      email: existing[0].email,
      displayName: existing[0].displayName,
      balance: existing[0].balance,
    };
  }

  // Pull profile fields from Clerk for nicer display
  let email: string | null = null;
  let displayName: string | null = null;
  try {
    const cu = await clerkClient.users.getUser(userId);
    email = cu.primaryEmailAddress?.emailAddress ?? cu.emailAddresses[0]?.emailAddress ?? null;
    const fullName = [cu.firstName, cu.lastName].filter(Boolean).join(" ").trim();
    displayName = fullName || cu.username || email || null;
  } catch {
    // Best-effort — ok if Clerk is unreachable.
  }

  return await db.transaction(async (tx) => {
    await tx
      .insert(usersTable)
      .values({ id: userId, email, displayName })
      .onConflictDoUpdate({
        target: usersTable.id,
        set: { email, displayName },
      });

    // INSERT...ON CONFLICT DO NOTHING is atomic: exactly one concurrent
    // first-login request wins and gets a non-empty `returning()`. That
    // winner — and only the winner — also writes the Welcome bonus tx,
    // which prevents duplicate bonuses on a first-login race.
    const insertedWallet = await tx
      .insert(walletsTable)
      .values({ userId, balance: STARTER_BALANCE })
      .onConflictDoNothing()
      .returning({ userId: walletsTable.userId });

    if (insertedWallet.length > 0) {
      await tx.insert(transactionsTable).values({
        userId,
        type: "credit",
        amount: STARTER_BALANCE,
        label: "Welcome bonus",
      });
    }

    const [walletRow] = await tx
      .select({ balance: walletsTable.balance })
      .from(walletsTable)
      .where(eq(walletsTable.userId, userId))
      .limit(1);

    return {
      id: userId,
      email,
      displayName,
      balance: walletRow?.balance ?? STARTER_BALANCE,
    };
  });
}
