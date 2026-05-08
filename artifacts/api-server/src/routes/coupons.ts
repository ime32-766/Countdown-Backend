import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, couponsTable } from "@workspace/db";
import { ValidateCouponBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/coupons/validate", async (req, res): Promise<void> => {
  const body = ValidateCouponBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const { code, orderTotal } = body.data;

  const [coupon] = await db
    .select()
    .from(couponsTable)
    .where(eq(couponsTable.code, code.toUpperCase()));

  if (!coupon) {
    res.status(400).json({ error: "Coupon code not found" });
    return;
  }

  if (!coupon.isActive) {
    res.status(400).json({ error: "This coupon is no longer active" });
    return;
  }

  const now = new Date();
  if (coupon.expiresAt && coupon.expiresAt < now) {
    res.status(400).json({ error: "This coupon has expired" });
    return;
  }

  if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
    res.status(400).json({ error: "This coupon has reached its usage limit" });
    return;
  }

  if (coupon.minimumOrder && orderTotal < parseFloat(coupon.minimumOrder)) {
    res.status(400).json({
      error: `Minimum order of ${coupon.minimumOrder} required for this coupon`,
    });
    return;
  }

  let discountAmount = 0;
  const discountValue = parseFloat(coupon.discountValue);

  if (coupon.discountType === "percentage") {
    discountAmount = (orderTotal * discountValue) / 100;
  } else {
    discountAmount = Math.min(discountValue, orderTotal);
  }

  res.json({
    id: coupon.id,
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: discountValue,
    minimumOrder: coupon.minimumOrder ? parseFloat(coupon.minimumOrder) : null,
    expiresAt: coupon.expiresAt?.toISOString() ?? null,
    discountAmount,
    isValid: true,
  });
});

export default router;
