import { Router, type IRouter } from "express";
import { eq, and, gte } from "drizzle-orm";
import { db, promotionsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/promotions/active", async (req, res): Promise<void> => {
  const now = new Date();

  const [promotion] = await db
    .select()
    .from(promotionsTable)
    .where(
      and(
        eq(promotionsTable.isActive, true),
        gte(promotionsTable.endsAt, now)
      )
    )
    .orderBy(promotionsTable.endsAt)
    .limit(1);

  if (!promotion) {
    res.status(404).json({ error: "No active promotion" });
    return;
  }

  res.json({
    ...promotion,
    endsAt: promotion.endsAt.toISOString(),
  });
});

export default router;
