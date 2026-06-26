const express = require("express");
const postController = require("../controllers/postController");
const authMiddleware = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

// Public routes
router.get("/", postController.getPosts);

// Protected routes (require authentication)
router.post("/", authMiddleware.protect, postController.createPost);
router.get("/me/posts", authMiddleware.protect, postController.getMyPosts);
router.get("/:id", postController.getPost);
router.patch("/:id", authMiddleware.protect, postController.updatePost);
router.delete("/:id", authMiddleware.protect, postController.deletePost);
router.post(
  "/:id/upload-image",
  authMiddleware.protect,
  upload.single("image"),
  postController.uploadImage,
);
module.exports = router;
