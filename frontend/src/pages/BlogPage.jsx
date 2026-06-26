import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getPost } from "../services/postService";
import { getImageUrl } from "../services/api";
import { toast } from "react-toastify";

const BlogPage = () => {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await getPost(id);
        setPost(response.data.post);
      } catch (error) {
        console.error("Failed to fetch post:", error);
        toast.error("Failed to load post");
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id]);

  if (loading) return <div className="container loading">Loading post...</div>;
  if (!post) return <div className="container">Post not found</div>;

  return (
    <div className="container" style={{ maxWidth: "800px" }}>
      <Link to="/" className="btn" style={{ marginBottom: "20px" }}>
        ← Back to Home
      </Link>
      <div className="card">
        {/* Featured Image */}
        {post.featuredImage && (
          <div style={{ marginBottom: "20px" }}>
            <img
              src={getImageUrl(post.featuredImage)}
              alt={post.title}
              style={{
                maxWidth: "100%",
                maxHeight: "400px",
                objectFit: "cover",
                borderRadius: "5px",
                width: "100%",
              }}
              onError={(e) => {
                console.error("Image failed to load:", e.target.src);
                e.target.style.display = "none";
              }}
            />
          </div>
        )}

        <h1>{post.title}</h1>
        <p style={{ color: "#666", marginBottom: "20px" }}>
          By {post.author?.name || "Unknown"} •{" "}
          {new Date(post.createdAt).toLocaleDateString()}
          {post.views > 0 && ` • 👁️ ${post.views} views`}
        </p>
        <div style={{ whiteSpace: "pre-wrap", lineHeight: "1.8" }}>
          {post.content}
        </div>
        <div style={{ marginTop: "20px" }}>
          {post.categories?.map((cat) => (
            <span
              key={cat}
              style={{
                background: "#e9ecef",
                padding: "2px 10px",
                borderRadius: "15px",
                marginRight: "5px",
                fontSize: "14px",
              }}
            >
              {cat}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BlogPage;
