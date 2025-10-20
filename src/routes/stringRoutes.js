import express from "express";
import {
  createString,
  getString,
  getAllStrings,
  deleteString,
  naturalLanguageFilter,
} from "../controllers/stringController.js";

const router = express.Router();

router.get("/", getAllStrings);
router.get("/filter-by-natural-language", naturalLanguageFilter);
router.get("/:string_value", getString);
router.post("/", createString);
router.delete("/:string_value", deleteString);

export default router;
