import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getMyPosts, deletePost } from "../services/postService";
import { toast } from "react-toastify";

const DashboardPage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await getMyPosts();
        setPosts(response.data.posts || []);
      } catch (error) {
        console.error("Failed to fetch posts:", error);
        toast.error("Failed to load your posts");
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;

    try {
      await deletePost(id);
      setPosts(posts.filter((post) => post._id !== id));
      toast.success("Post deleted successfully");
    } catch (error) {
      toast.error("Failed to delete post");
    }
  };

  if (loading)
    return <div className="container loading">Loading your posts...</div>;

  return (
    <div className="container">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
          flexWrap: "wrap",
          gap: "10px",
        }}
      >
        <h1>My Dashboard</h1>
        <div style={{ display: "flex", gap: "10px" }}>
          <Link
            to="/profile"
            className="btn"
            style={{ background: "#6c757d", color: "white" }}
          >
            👤 Profile
          </Link>
          <Link to="/create-post" className="btn btn-primary">
            + Create New Post
          </Link>
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "40px" }}>
          <p>You haven't created any posts yet.</p>
          <Link
            to="/create-post"
            className="btn btn-primary"
            style={{ marginTop: "10px" }}
          >
            Create Your First Post
          </Link>
        </div>
      ) : (
        posts.map((post) => (
          <div key={post._id} className="card">
            <h2>
              <Link to={`/blog/${post._id}`} style={{ color: "#007bff" }}>
                {post.title}
              </Link>
            </h2>
            <p>
              Status:{" "}
              <span
                style={{
                  color:
                    post.status === "published"
                      ? "#28a745"
                      : post.status === "draft"
                        ? "#ffc107"
                        : "#dc3545",
                }}
              >
                {post.status}
              </span>
              {" • "}
              {new Date(post.createdAt).toLocaleDateString()}
            </p>
            <p>{post.content?.substring(0, 150) || ""}...</p>
            <div
              style={{
                marginTop: "10px",
                display: "flex",
                gap: "10px",
                flexWrap: "wrap",
              }}
            >
              <Link to={`/edit-post/${post._id}`} className="btn btn-primary">
                Edit
              </Link>
              <button
                onClick={() => handleDelete(post._id)}
                className="btn btn-danger"
              >
                Delete
              </button>
              <Link
                to={`/blog/${post._id}`}
                className="btn"
                style={{ background: "#6c757d", color: "white" }}
              >
                View
              </Link>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default DashboardPage;
