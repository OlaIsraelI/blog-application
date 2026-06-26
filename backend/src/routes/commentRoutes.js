const express = require("express");
const commentController = require("../controllers/commentController");
const authMiddleware = require("../middleware/auth");

const router = express.Router({ mergeParams: true });

// Public routes (view comments)
router.get("/", commentController.getPostComments);

// Protected routes (require authentication)
router.post("/", authMiddleware.protect, commentController.addComment);
router.patch(
  "/:commentId",
  authMiddleware.protect,
  commentController.updateComment,
);
router.delete(
  "/:commentId",
  authMiddleware.protect,
  commentController.deleteComment,
);
router.post(
  "/:commentId/like",
  authMiddleware.protect,
  commentController.likeComment,
);
router.get("/:commentId/replies", commentController.getCommentReplies);

module.exports = router;
