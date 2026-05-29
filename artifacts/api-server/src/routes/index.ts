import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import childrenRouter from "./children";
import subjectsRouter from "./subjects";
import lessonsRouter from "./lessons";
import exercisesRouter from "./exercises";
import progressRouter from "./progress";
import gamesRouter from "./games";
import rewardsRouter from "./rewards";
import storiesRouter from "./stories";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(childrenRouter);
router.use(subjectsRouter);
router.use(lessonsRouter);
router.use(exercisesRouter);
router.use(progressRouter);
router.use(gamesRouter);
router.use(rewardsRouter);
router.use(storiesRouter);
router.use(dashboardRouter);

export default router;
