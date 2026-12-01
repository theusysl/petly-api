import { Router } from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { createContactNotification, listMyNotifications } from "../controllers/notificationController.js";

const router = Router();
router.use(protect);
router.get("/mine", listMyNotifications);
router.post("/contact", createContactNotification);

export default router;
