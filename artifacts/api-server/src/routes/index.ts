import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import medicinesRouter from "./medicines";
import categoriesRouter from "./categories";
import prescriptionsRouter from "./prescriptions";
import ordersRouter from "./orders";
import usersRouter from "./users";
import remindersRouter from "./reminders";
import blogRouter from "./blog";
import interactionsRouter from "./interactions";
import analyticsRouter from "./analytics";
import chatRouter from "./chat";
import healthTrackersRouter from "./health-trackers";
import aiRouter from "./ai";

const router: IRouter = Router();

router.use(authRouter);
router.use(healthRouter);
router.use(medicinesRouter);
router.use(categoriesRouter);
router.use(prescriptionsRouter);
router.use(ordersRouter);
router.use(usersRouter);
router.use(remindersRouter);
router.use(blogRouter);
router.use(interactionsRouter);
router.use(analyticsRouter);
router.use(chatRouter);
router.use(healthTrackersRouter);
router.use(aiRouter);

export default router;
