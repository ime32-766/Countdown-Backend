import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productsRouter from "./products";
import ordersRouter from "./orders";
import couponsRouter from "./coupons";
import promotionsRouter from "./promotions";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(productsRouter);
router.use(ordersRouter);
router.use(couponsRouter);
router.use(promotionsRouter);
router.use(statsRouter);

export default router;
