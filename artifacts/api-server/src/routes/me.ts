import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import {
  db,
  walletsTable,
  transactionsTable,
  hiresTable,
  agentsTable,
} from "@workspace/db";
import { requireAuth, type AuthedRequest } from "../lib/auth";
import { ensureUser } from "../lib/users";

const router: IRouter = Router();

router.use(requireAuth);

router.get("/me", async (req, res) => {
  const { userId } = req as AuthedRequest;
  const user = await ensureUser(userId);
  res.json(user);
});

router.get("/me/wallet", async (req, res) => {
  const { userId } = req as AuthedRequest;
  const user = await ensureUser(userId);
  const txs = await db
    .select()
    .from(transactionsTable)
    .where(eq(transactionsTable.userId, userId))
    .orderBy(desc(transactionsTable.createdAt))
    .limit(50);

  res.json({
    balance: user.balance,
    transactions: txs.map((tx) => ({
      id: tx.id,
      type: tx.type,
      amount: tx.amount,
      label: tx.label,
      hireId: tx.hireId,
      createdAt: tx.createdAt.toISOString(),
    })),
  });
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

export default router;
