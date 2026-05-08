import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, ordersTable, productsTable, couponsTable } from "@workspace/db";
import { GetOrderParams, CreateOrderBody, GetOrdersQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/orders", async (req, res): Promise<void> => {
  const query = GetOrdersQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  let orders;
  if (query.data.status) {
    orders = await db
      .select()
      .from(ordersTable)
      .where(eq(ordersTable.status, query.data.status));
  } else {
    orders = await db.select().from(ordersTable);
  }

  res.json(
    orders.map((o) => ({
      ...o,
      subtotal: parseFloat(o.subtotal),
      discountAmount: parseFloat(o.discountAmount),
      total: parseFloat(o.total),
    }))
  );
});

router.post("/orders", async (req, res): Promise<void> => {
  const body = CreateOrderBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const { customerName, customerEmail, customerPhone, shippingAddress, couponCode, items } = body.data;

  // Validate and compute items
  const orderItems = [];
  let subtotal = 0;

  for (const item of items) {
    const [product] = await db
      .select()
      .from(productsTable)
      .where(eq(productsTable.id, item.productId));

    if (!product) {
      res.status(400).json({ error: `Product ${item.productId} not found` });
      return;
    }

    const unitPrice = parseFloat(product.price);
    const totalPrice = unitPrice * item.quantity;
    subtotal += totalPrice;

    orderItems.push({
      productId: item.productId,
      productName: product.name,
      quantity: item.quantity,
      unitPrice,
      totalPrice,
    });
  }

  // Apply coupon if provided
  let discountAmount = 0;
  if (couponCode) {
    const [coupon] = await db
      .select()
      .from(couponsTable)
      .where(eq(couponsTable.code, couponCode.toUpperCase()));

    if (coupon && coupon.isActive) {
      const now = new Date();
      const expired = coupon.expiresAt && coupon.expiresAt < now;
      const limitReached = coupon.usageLimit && coupon.usageCount >= coupon.usageLimit;
      const minimumMet = !coupon.minimumOrder || subtotal >= parseFloat(coupon.minimumOrder);

      if (!expired && !limitReached && minimumMet) {
        if (coupon.discountType === "percentage") {
          discountAmount = (subtotal * parseFloat(coupon.discountValue)) / 100;
        } else {
          discountAmount = Math.min(parseFloat(coupon.discountValue), subtotal);
        }

        // Increment usage count
        await db
          .update(couponsTable)
          .set({ usageCount: coupon.usageCount + 1 })
          .where(eq(couponsTable.id, coupon.id));
      }
    }
  }

  const total = Math.max(0, subtotal - discountAmount);

  const [order] = await db
    .insert(ordersTable)
    .values({
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      status: "confirmed",
      subtotal: subtotal.toFixed(2),
      discountAmount: discountAmount.toFixed(2),
      total: total.toFixed(2),
      couponCode: couponCode ?? null,
      items: orderItems,
    })
    .returning();

  res.status(201).json({
    ...order,
    subtotal: parseFloat(order.subtotal),
    discountAmount: parseFloat(order.discountAmount),
    total: parseFloat(order.total),
  });
});

router.get("/orders/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetOrderParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid order id" });
    return;
  }

  const [order] = await db
    .select()
    .from(ordersTable)
    .where(eq(ordersTable.id, params.data.id));

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json({
    ...order,
    subtotal: parseFloat(order.subtotal),
    discountAmount: parseFloat(order.discountAmount),
    total: parseFloat(order.total),
  });
});

export default router;
