import { Router, type IRouter } from "express";
import { desc, eq, and, ne, sql, isNull } from "drizzle-orm";
import {
  db,
  walletsTable,
  transactionsTable,
  hiresTable,
  agentsTable,
  usersTable,
} from "@workspace/db";
import { requireAuth, type AuthedRequest } from "../lib/auth";
import { ensureUser } from "../lib/users";

const router: IRouter = Router();

router.use(requireAuth);

const TOP_UP_PACKAGES: Record<string, { amount: number; label: string }> = {
  nitpack_100: { amount: 100, label: "Top-up · 100 NIT" },
  nitpack_500: { amount: 500, label: "Top-up · 500 NIT" },
  nitpack_2000: { amount: 2000, label: "Top-up · 2,000 NIT" },
};

const REFERRAL_BONUS = 50;

function generateReferralCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 7; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

async function buildWalletResponse(userId: string) {
  const user = await ensureUser(userId);
  const txs = await db
    .select()
    .from(transactionsTable)
    .where(eq(transactionsTable.userId, userId))
    .orderBy(desc(transactionsTable.createdAt))
    .limit(50);
  return {
    balance: user.balance,
    transactions: txs.map((tx) => ({
      id: tx.id,
      type: tx.type,
      amount: tx.amount,
      label: tx.label,
      hireId: tx.hireId,
      createdAt: tx.createdAt.toISOString(),
    })),
  };
}

router.get("/me", async (req, res) => {
  const { userId } = req as AuthedRequest;
  const user = await ensureUser(userId);
  res.json(user);
});

router.get("/me/wallet", async (req, res) => {
  const { userId } = req as AuthedRequest;
  res.json(await buildWalletResponse(userId));
});

router.get("/me/agents", async (req, res) => {
  const { userId } = req as AuthedRequest;
  await ensureUser(userId);

  const rows = await db
    .select()
    .from(agentsTable)
    .where(eq(agentsTable.createdByUserId, userId))
    .orderBy(desc(agentsTable.createdAt));

  res.json(
    rows.map((row) => ({
      id: row.id,
      name: row.name,
      description: row.description,
      category: row.category,
      rating: Number(row.rating),
      reviews: row.reviews,
      userCount: row.userCount,
      price: row.price,
      icon: row.icon,
      color: row.color,
      glow: row.glow,
      tags: row.tags,
      featured: row.featured,
      createdByUserId: row.createdByUserId,
    })),
  );
});

router.get("/me/hires", async (req, res) => {
  const { userId } = req as AuthedRequest;
  await ensureUser(userId);

  const rows = await db
    .select({
      hire: hiresTable,
      agentName: agentsTable.name,
      agentIcon: agentsTable.icon,
      agentColor: agentsTable.color,
    })
    .from(hiresTable)
    .innerJoin(agentsTable, eq(agentsTable.id, hiresTable.agentId))
    .where(eq(hiresTable.userId, userId))
    .orderBy(desc(hiresTable.createdAt));

  res.json(
    rows.map(({ hire, agentName, agentIcon, agentColor }) => ({
      id: hire.id,
      agentId: hire.agentId,
      agentName,
      agentIcon,
      agentColor,
      task: hire.task,
      contextNote: hire.contextNote,
      deadline: hire.deadline,
      notifyEmail: hire.notifyEmail,
      price: hire.price,
      status: hire.status,
      result: hire.result,
      createdAt: hire.createdAt.toISOString(),
      completedAt: hire.completedAt ? hire.completedAt.toISOString() : null,
    })),
  );
});

router.post("/me/topup", async (req, res) => {
  const { userId } = req as AuthedRequest;
  const { packageId } = req.body as { packageId?: string };

  const pkg = packageId ? TOP_UP_PACKAGES[packageId] : null;
  if (!pkg) {
    res.status(400).json({
      error: "Invalid package. Valid options: nitpack_100, nitpack_500, nitpack_2000",
      code: "invalid_package",
    });
    return;
  }

  await ensureUser(userId);

  await db.transaction(async (tx) => {
    await tx
      .update(walletsTable)
      .set({ balance: sql`${walletsTable.balance} + ${pkg.amount}` })
      .where(eq(walletsTable.userId, userId));

    await tx.insert(transactionsTable).values({
      userId,
      type: "credit",
      amount: pkg.amount,
      label: pkg.label,
    });
  });

  res.json(await buildWalletResponse(userId));
});

router.get("/me/referral", async (req, res) => {
  const { userId } = req as AuthedRequest;
  await ensureUser(userId);

  const [row] = await db
    .select({ referralCode: usersTable.referralCode })
    .from(usersTable)
    .where(eq(usersTable.id, userId))
    .limit(1);

  let code = row?.referralCode ?? null;

  if (!code) {
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = generateReferralCode();
      try {
        // WHERE referral_code IS NULL ensures concurrent first-loads don't overwrite
        const updated = await db
          .update(usersTable)
          .set({ referralCode: candidate })
          .where(and(eq(usersTable.id, userId), isNull(usersTable.referralCode)))
          .returning({ referralCode: usersTable.referralCode });
        if (updated.length > 0) {
          code = candidate;
          break;
        } else {
          // Another request already set a code — re-fetch it
          const [fresh] = await db
            .select({ referralCode: usersTable.referralCode })
            .from(usersTable)
            .where(eq(usersTable.id, userId))
            .limit(1);
          code = fresh?.referralCode ?? null;
          break;
        }
      } catch (err: unknown) {
        // Only retry on unique constraint violations (Postgres code 23505)
        const isUniqueViolation =
          err &&
          typeof err === "object" &&
          "code" in err &&
          (err as { code: string }).code === "23505";
        if (!isUniqueViolation) throw err;
      }
    }
  }

  const bonusTxs = await db
    .select({ amount: transactionsTable.amount })
    .from(transactionsTable)
    .where(
      and(
        eq(transactionsTable.userId, userId),
        eq(transactionsTable.label, "Referral bonus — friend joined"),
      ),
    );
  const totalBonusEarned = bonusTxs.reduce((s, r) => s + r.amount, 0);

  const referrals = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.referredBy, userId));

  const origin =
    process.env.APP_ORIGIN ??
    `https://${process.env.REPLIT_DEV_DOMAIN ?? "localhost"}`;

  res.json({
    code: code ?? "",
    link: `${origin}/sign-up?ref=${code ?? ""}`,
    referralsCount: referrals.length,
    totalBonusEarned,
  });
});

router.post("/me/referral/apply", async (req, res) => {
  const { userId } = req as AuthedRequest;
  const { code } = req.body as { code?: string };

  if (!code?.trim()) {
    res.status(400).json({ error: "Referral code is required", code: "missing_code" });
    return;
  }

  await ensureUser(userId);

  const normalised = code.trim().toUpperCase();

  const [selfRow] = await db
    .select({ referralCode: usersTable.referralCode })
    .from(usersTable)
    .where(eq(usersTable.id, userId))
    .limit(1);

  if (selfRow?.referralCode === normalised) {
    res.status(400).json({ error: "You cannot use your own referral code", code: "self_referral" });
    return;
  }

  const [inviter] = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(and(eq(usersTable.referralCode, normalised), ne(usersTable.id, userId)))
    .limit(1);

  if (!inviter) {
    res.status(400).json({ error: "Referral code not found", code: "invalid_code" });
    return;
  }

  try {
    await db.transaction(async (tx) => {
      // Atomic: only updates when referred_by IS NULL — prevents race-condition double-credit
      // Sets referralBonusPaid=true alongside referredBy to mark the bonus as issued
      const claimed = await tx
        .update(usersTable)
        .set({ referredBy: inviter.id, referralBonusPaid: true })
        .where(and(eq(usersTable.id, userId), isNull(usersTable.referredBy)))
        .returning({ id: usersTable.id });

      if (claimed.length === 0) {
        throw Object.assign(new Error("already_used"), { alreadyUsed: true });
      }

      await tx.insert(transactionsTable).values([
        { userId, type: "credit", amount: REFERRAL_BONUS, label: "Referral bonus — welcome gift" },
        { userId: inviter.id, type: "credit", amount: REFERRAL_BONUS, label: "Referral bonus — friend joined" },
      ]);

      await tx
        .update(walletsTable)
        .set({ balance: sql`${walletsTable.balance} + ${REFERRAL_BONUS}` })
        .where(eq(walletsTable.userId, userId));

      await tx
        .update(walletsTable)
        .set({ balance: sql`${walletsTable.balance} + ${REFERRAL_BONUS}` })
        .where(eq(walletsTable.userId, inviter.id));
    });
  } catch (err: unknown) {
    if (err && typeof err === "object" && "alreadyUsed" in err) {
      res.status(400).json({ error: "You have already used a referral code", code: "already_used" });
      return;
    }
    throw err;
  }

  const updated = await ensureUser(userId);
  res.json(updated);
});

export default router;
