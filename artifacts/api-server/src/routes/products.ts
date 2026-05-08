import { Router, type IRouter } from "express";
import { eq, avg, count, and } from "drizzle-orm";
import { db, productsTable, reviewsTable } from "@workspace/db";
import {
  GetProductsQueryParams,
  GetProductParams,
  GetProductReviewsParams,
  CreateReviewParams,
  CreateReviewBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/products", async (req, res): Promise<void> => {
  const query = GetProductsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const conditions = [];
  conditions.push(eq(productsTable.isActive, true));
  if (query.data.category) {
    conditions.push(eq(productsTable.category, query.data.category));
  }
  if (query.data.featured !== undefined) {
    conditions.push(eq(productsTable.isFeatured, query.data.featured));
  }

  const products = await db
    .select()
    .from(productsTable)
    .where(and(...conditions));

  const reviewStats = await db
    .select({
      productId: reviewsTable.productId,
      avg: avg(reviewsTable.rating),
      cnt: count(reviewsTable.id),
    })
    .from(reviewsTable)
    .groupBy(reviewsTable.productId);

  const statsMap = new Map(reviewStats.map((r) => [r.productId, r]));

  const result = products.map((p) => {
    const stats = statsMap.get(p.id);
    return {
      ...p,
      price: parseFloat(p.price),
      originalPrice: p.originalPrice ? parseFloat(p.originalPrice) : null,
      averageRating: stats ? parseFloat(stats.avg ?? "0") : null,
      reviewCount: stats ? Number(stats.cnt) : 0,
    };
  });

  res.json(result);
});

router.post("/products", async (req, res): Promise<void> => {
  const body = req.body;
  if (!body.name || !body.slug || !body.description) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const [product] = await db
    .insert(productsTable)
    .values({
      name: body.name,
      slug: body.slug,
      description: body.description,
      shortDescription: body.shortDescription || "",
      price: body.price.toString(),
      originalPrice: body.originalPrice?.toString() ?? null,
      category: body.category,
      imageUrl: body.imageUrl,
      benefits: body.benefits || [],
      ingredients: body.ingredients ?? null,
      quantity: body.quantity || 60,
      isFeatured: body.isFeatured ?? false,
      stock: body.stock || 100,
    })
    .returning();

  res.status(201).json({
    ...product,
    price: parseFloat(product.price),
    originalPrice: product.originalPrice ? parseFloat(product.originalPrice) : null,
    averageRating: null,
    reviewCount: 0,
  });
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetProductParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid product id" });
    return;
  }

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, params.data.id));

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const [stats] = await db
    .select({
      avg: avg(reviewsTable.rating),
      cnt: count(reviewsTable.id),
    })
    .from(reviewsTable)
    .where(eq(reviewsTable.productId, params.data.id));

  res.json({
    ...product,
    price: parseFloat(product.price),
    originalPrice: product.originalPrice ? parseFloat(product.originalPrice) : null,
    averageRating: stats?.avg ? parseFloat(stats.avg) : null,
    reviewCount: stats ? Number(stats.cnt) : 0,
  });
});

router.get("/products/:id/reviews", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetProductReviewsParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid product id" });
    return;
  }

  const reviews = await db
    .select()
    .from(reviewsTable)
    .where(eq(reviewsTable.productId, params.data.id))
    .orderBy(reviewsTable.createdAt);

  res.json(reviews);
});

router.post("/products/:id/reviews", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = CreateReviewParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid product id" });
    return;
  }

  const body = CreateReviewBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [product] = await db
    .select({ id: productsTable.id })
    .from(productsTable)
    .where(eq(productsTable.id, params.data.id));

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const [review] = await db
    .insert(reviewsTable)
    .values({
      productId: params.data.id,
      authorName: body.data.authorName,
      rating: body.data.rating,
      comment: body.data.comment,
      verifiedPurchase: false,
    })
    .returning();

  res.status(201).json(review);
});

export default router;
