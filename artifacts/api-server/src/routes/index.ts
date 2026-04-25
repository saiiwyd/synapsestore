import { Router, type IRouter } from "express";
import healthRouter from "./health";
import agentsRouter from "./agents";
import meRouter from "./me";
import hiresRouter from "./hires";

const router: IRouter = Router();

router.use(healthRouter);
router.use(agentsRouter);
router.use(meRouter);
router.use(hiresRouter);

export default router;
