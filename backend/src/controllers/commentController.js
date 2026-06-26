const Comment = require("../models/Comment");
const Post = require("../models/Post");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

// Add a comment to a post
exports.addComment = catchAsync(async (req, res, next) => {
  const { content, parentComment } = req.body;
  const { postId } = req.params;

  if (!content) {
    return next(new AppError("Comment content is required", 400));
  }

  // Check if post exists
  const post = await Post.findById(postId);
  if (!post) {
    return next(new AppError("No post found with that ID", 404));
  }

  const comment = await Comment.create({
    content,
    author: req.user.id,
    post: postId,
    parentComment: parentComment || null,
  });

  await comment.populate("author", "name email");

  res.status(201).json({
    status: "success",
    data: { comment },
  });
});

// Get all comments for a post
exports.getPostComments = catchAsync(async (req, res, next) => {
  const { postId } = req.params;

  const post = await Post.findById(postId);
  if (!post) {
    return next(new AppError("No post found with that ID", 404));
  }

  const comments = await Comment.find({
    post: postId,
    parentComment: null,
  })
    .populate("author", "name email")
    .sort({ createdAt: -1 });

  // Get replies for each comment
  const commentsWithReplies = await Promise.all(
    comments.map(async (comment) => {
      const replies = await Comment.find({
        parentComment: comment._id,
      })
        .populate("author", "name email")
        .sort({ createdAt: 1 });

      return {
        ...comment.toObject(),
        replies,
      };
    }),
  );

  res.status(200).json({
    status: "success",
    results: commentsWithReplies.length,
    data: { comments: commentsWithReplies },
  });
});

// Update a comment (author only)
exports.updateComment = catchAsync(async (req, res, next) => {
  const { content } = req.body;
  const { commentId } = req.params;

  if (!content) {
    return next(new AppError("Comment content is required", 400));
  }

  const comment = await Comment.findById(commentId);

  if (!comment) {
    return next(new AppError("No comment found with that ID", 404));
  }

  if (comment.author.toString() !== req.user.id) {
    return next(
      new AppError("You are not authorized to update this comment", 403),
    );
  }

  comment.content = content;
  await comment.save();
  await comment.populate("author", "name email");

  res.status(200).json({
    status: "success",
    data: { comment },
  });
});

// Delete a comment (author or admin)
exports.deleteComment = catchAsync(async (req, res, next) => {
  const { commentId } = req.params;

  const comment = await Comment.findById(commentId);

  if (!comment) {
    return next(new AppError("No comment found with that ID", 404));
  }

  if (comment.author.toString() !== req.user.id && req.user.role !== "admin") {
    return next(
      new AppError("You are not authorized to delete this comment", 403),
    );
  }

  await Comment.deleteMany({ parentComment: commentId });
  await comment.deleteOne();

  res.status(200).json({
    status: "success",
    message: "Comment deleted successfully",
  });
});

// Like a comment
exports.likeComment = catchAsync(async (req, res, next) => {
  const { commentId } = req.params;

  const comment = await Comment.findById(commentId);

  if (!comment) {
    return next(new AppError("No comment found with that ID", 404));
  }

  const userId = req.user.id;
  const isLiked = comment.likes.includes(userId);

  if (isLiked) {
    comment.likes = comment.likes.filter((id) => id.toString() !== userId);
  } else {
    comment.likes.push(userId);
  }

  await comment.save();

  res.status(200).json({
    status: "success",
    data: {
      likes: comment.likes.length,
      isLiked: !isLiked,
    },
  });
});

// Get comment replies
exports.getCommentReplies = catchAsync(async (req, res, next) => {
  const { commentId } = req.params;

  const replies = await Comment.find({ parentComment: commentId })
    .populate("author", "name email")
    .sort({ createdAt: 1 });

  res.status(200).json({
    status: "success",
    results: replies.length,
    data: { replies },
  });
});
