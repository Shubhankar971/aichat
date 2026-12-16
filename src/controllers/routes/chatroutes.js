
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  listChats,
  createChat
} from "../controllers/chatController.js";

const router = Router();

router.use(requireAuth);

router.get("/", listChats);
router.post("/", createChat);

export default router;
