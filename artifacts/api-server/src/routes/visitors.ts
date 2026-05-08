import { Router, type IRouter } from "express";
import { desc } from "drizzle-orm";
import { db, visitorsTable } from "@workspace/db";

const router: IRouter = Router();

router.post("/visitors/track", async (req, res): Promise<void> => {
  try {
    const ip =
      (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
      req.socket.remoteAddress ||
      null;

    await db.insert(visitorsTable).values({
      sessionId: req.body.sessionId ?? null,
      ipAddress: ip,
      userAgent: req.headers["user-agent"] ?? null,
      pagePath: req.body.pagePath ?? "/",
      userId: req.session.userId ?? null,
      userEmail: req.session.userEmail ?? req.body.userEmail ?? null,
      userName: req.session.userName ?? req.body.userName ?? null,
      referrer: req.headers["referer"] ?? req.body.referrer ?? null,
    });

    res.json({ ok: true });
  } catch {
    res.json({ ok: false });
  }
});

router.get("/visitors", async (req, res): Promise<void> => {
  const visitors = await db
    .select()
    .from(visitorsTable)
    .orderBy(desc(visitorsTable.visitedAt))
    .limit(500);
  res.json(visitors);
});

export default router;
