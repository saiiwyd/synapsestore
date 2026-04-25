import { Router, type IRouter } from "express";
import healthRouter from "./health";
import agentsRouter from "./agents";
import meRouter from "./me";
import hiresRouter from "./hires";
import summonRouter from "./summon";

const router: IRouter = Router();

router.use(healthRouter);
router.use(agentsRouter);
// summonRouter MUST be mounted before meRouter — meRouter applies a
// blanket `requireAuth` middleware that intercepts every request
// reaching it (even unrelated paths). The summon endpoints handle their
// own auth (access key / Clerk session), so they need first dibs.
router.use(summonRouter);
router.use(meRouter);
router.use(hiresRouter);

export default router;
