import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getPosts } from "../services/postService";
import SearchBar from "../components/common/SearchBar";

const HomePage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchPosts = async (params = {}) => {
    setLoading(true);
    try {
      const queryParams = {};
      if (params.searchTerm || searchTerm)
        queryParams.search = params.searchTerm || searchTerm;
      if (params.category || category)
        queryParams.category = params.category || category;
      if (params.sortBy || sortBy) queryParams.sortBy = params.sortBy || sortBy;
      queryParams.page = currentPage;
      queryParams.limit = 5;

      const response = await getPosts(queryParams);
      setPosts(response.data.posts || []);
      setTotalPages(response.pagination?.totalPages || 1);
    } catch (error) {
      console.error("Failed to fetch posts:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts({ searchTerm, category, sortBy });
  }, [currentPage]);

  const handleSearch = (params) => {
    setSearchTerm(params.searchTerm);
    setCategory(params.category);
    setSortBy(params.sortBy);
    setCurrentPage(1);
    fetchPosts(params);
  };

  const handleClear = () => {
    setSearchTerm("");
    setCategory("");
    setSortBy("newest");
    setCurrentPage(1);
    fetchPosts({ searchTerm: "", category: "", sortBy: "newest" });
  };

  const goToPage = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading) return <div className="container loading">Loading posts...</div>;

  return (
    <div className="container">
      <h1>Blog Posts</h1>

      {/* Search and Filter Bar */}
      <div className="card" style={{ marginBottom: "20px" }}>
        <SearchBar
          onSearch={handleSearch}
          onClear={handleClear}
          initialSearch={searchTerm}
          initialCategory={category}
          initialSortBy={sortBy}
        />
      </div>

      {posts.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "40px" }}>
          <p>No posts found. Try adjusting your search.</p>
        </div>
      ) : (
        <>
          {posts.map((post) => (
            <div key={post._id} className="card">
              <h2>
                <Link to={`/blog/${post._id}`} style={{ color: "#007bff" }}>
                  {post.title}
                </Link>
              </h2>
              <p style={{ color: "#666", fontSize: "14px" }}>
                By {post.author?.name || "Unknown"} •{" "}
                {new Date(post.createdAt).toLocaleDateString()}
                {post.views > 0 && ` • 👁️ ${post.views} views`}
              </p>
              <p>{post.content?.substring(0, 200) || ""}...</p>
              <div
                style={{
                  marginTop: "10px",
                  display: "flex",
                  gap: "5px",
                  flexWrap: "wrap",
                }}
              >
                {post.categories?.map((cat) => (
                  <span
                    key={cat}
                    style={{
                      background: "#e9ecef",
                      padding: "2px 10px",
                      borderRadius: "15px",
                      fontSize: "12px",
                    }}
                  >
                    {cat}
                  </span>
                ))}
              </div>
              <Link
                to={`/blog/${post._id}`}
                className="btn btn-primary"
                style={{ marginTop: "10px" }}
              >
                Read More →
              </Link>
            </div>
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "10px",
                marginTop: "20px",
                flexWrap: "wrap",
              }}
            >
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="btn"
                style={{
                  background: currentPage === 1 ? "#e9ecef" : "#007bff",
                  color: currentPage === 1 ? "#6c757d" : "white",
                }}
              >
                Previous
              </button>
              <span style={{ padding: "10px" }}>
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="btn"
                style={{
                  background:
                    currentPage === totalPages ? "#e9ecef" : "#007bff",
                  color: currentPage === totalPages ? "#6c757d" : "white",
                }}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default HomePage;
