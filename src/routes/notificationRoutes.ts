import { Router } from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { createContactNotification, listMyNotifications, listSentNotifications } from "../controllers/notificationController.js";

const router = Router();
router.use(protect);
router.get("/mine", listMyNotifications);
router.get("/sent", listSentNotifications);
router.post("/contact", createContactNotification);

export default router;
