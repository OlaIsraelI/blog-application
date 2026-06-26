const Post = require("../models/Post");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

// Create a new post
exports.createPost = catchAsync(async (req, res, next) => {
  const { title, content, categories, tags, status } = req.body;

  const post = await Post.create({
    title,
    content,
    author: req.user.id,
    categories: categories || [],
    tags: tags || [],
    status: status || "draft",
  });

  res.status(201).json({
    status: "success",
    data: { post },
  });
});

// Get all posts with search, filter, and pagination (public)
exports.getPosts = catchAsync(async (req, res, next) => {
  const {
    search,
    category,
    tag,
    sortBy = "newest",
    page = 1,
    limit = 5,
  } = req.query;

  // Build filter object
  const filter = { status: "published" };

  // Search by title or content
  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { content: { $regex: search, $options: "i" } },
    ];
  }

  // Filter by category
  if (category) {
    filter.categories = { $in: [category] };
  }

  // Filter by tag
  if (tag) {
    filter.tags = { $in: [tag] };
  }

  // Sort options
  let sort = { createdAt: -1 };
  if (sortBy === "oldest") sort = { createdAt: 1 };
  if (sortBy === "popular") sort = { views: -1 };

  // Pagination
  const pageNum = parseInt(page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 5;
  const skip = (pageNum - 1) * limitNum;

  const posts = await Post.find(filter)
    .populate("author", "name email")
    .sort(sort)
    .skip(skip)
    .limit(limitNum);

  const totalPosts = await Post.countDocuments(filter);
  const totalPages = Math.ceil(totalPosts / limitNum);

  res.status(200).json({
    status: "success",
    results: posts.length,
    data: { posts },
    pagination: {
      currentPage: pageNum,
      totalPages,
      totalPosts,
      limit: limitNum,
    },
  });
});

// Get a single post (public)
exports.getPost = catchAsync(async (req, res, next) => {
  const post = await Post.findById(req.params.id).populate(
    "author",
    "name email",
  );

  if (!post) {
    return next(new AppError("No post found with that ID", 404));
  }

  post.views += 1;
  await post.save({ validateBeforeSave: false });

  res.status(200).json({
    status: "success",
    data: { post },
  });
});

// Update a post (author only)
exports.updatePost = catchAsync(async (req, res, next) => {
  const { title, content, categories, tags, status } = req.body;

  const post = await Post.findById(req.params.id);

  if (!post) {
    return next(new AppError("No post found with that ID", 404));
  }

  if (post.author.toString() !== req.user.id) {
    return next(
      new AppError("You are not authorized to update this post", 403),
    );
  }

  if (title) post.title = title;
  if (content) post.content = content;
  if (categories) post.categories = categories;
  if (tags) post.tags = tags;
  if (status) post.status = status;

  await post.save();

  res.status(200).json({
    status: "success",
    data: { post },
  });
});

// Delete a post (author only)
exports.deletePost = catchAsync(async (req, res, next) => {
  const post = await Post.findById(req.params.id);

  if (!post) {
    return next(new AppError("No post found with that ID", 404));
  }

  if (post.author.toString() !== req.user.id) {
    return next(
      new AppError("You are not authorized to delete this post", 403),
    );
  }

  await post.deleteOne();

  res.status(200).json({
    status: "success",
    message: "Post deleted successfully",
  });
});

// Get current user's posts
exports.getMyPosts = catchAsync(async (req, res, next) => {
  const posts = await Post.find({ author: req.user.id }).sort({
    createdAt: -1,
  });

  res.status(200).json({
    status: "success",
    results: posts.length,
    data: { posts },
  });
});

//update post with featured image
exports.uploadImage = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError("Please upload an image", 400));
  }

  const post = await Post.findById(req.params.id);

  if (!post) {
    return next(new AppError("No post found with that ID", 404));
  }

  if (post.author.toString() !== req.user.id) {
    return next(
      new AppError("You are not authorized to update this post", 403),
    );
  }

  const imageUrl = `/uploads/${req.file.filename}`;
  post.featuredImage = imageUrl;
  await post.save();

  res.status(200).json({
    status: "success",
    data: { post },
  });
});
