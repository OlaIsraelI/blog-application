import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  createPost,
  updatePost,
  getPost,
  uploadImage,
} from "../services/postService";
import { getImageUrl } from "../services/api";
import { toast } from "react-toastify";

const CreatePostPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    categories: "",
    tags: "",
    status: "draft",
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditing);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    if (isEditing) {
      const fetchPost = async () => {
        try {
          const response = await getPost(id);
          const post = response.data.post;
          setFormData({
            title: post.title || "",
            content: post.content || "",
            categories: post.categories?.join(", ") || "",
            tags: post.tags?.join(", ") || "",
            status: post.status || "draft",
          });
          if (post.featuredImage) {
            setImagePreview(getImageUrl(post.featuredImage));
          }
        } catch (error) {
          toast.error("Failed to load post");
          navigate("/dashboard");
        } finally {
          setFetching(false);
        }
      };
      fetchPost();
    }
  }, [id, isEditing, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = {
        ...formData,
        categories: formData.categories
          .split(",")
          .map((c) => c.trim())
          .filter((c) => c),
        tags: formData.tags
          .split(",")
          .map((t) => t.trim())
          .filter((t) => t),
      };

      let response;
      if (isEditing) {
        response = await updatePost(id, data);
        toast.success("Post updated successfully!");
      } else {
        response = await createPost(data);
        toast.success("Post created successfully!");
      }

      // Upload image if selected
      if (imageFile && response.data.post._id) {
        const postId = response.data.post._id;
        await handleImageUpload(postId);
      }

      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to save post");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (postId) => {
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("image", imageFile);
      await uploadImage(postId, formData);
      toast.success("Image uploaded successfully!");
    } catch (error) {
      toast.error("Failed to upload image");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image must be less than 5MB");
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  if (fetching) return <div className="container loading">Loading post...</div>;

  return (
    <div className="container" style={{ maxWidth: "800px" }}>
      <h1>{isEditing ? "Edit Post" : "Create New Post"}</h1>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              minLength={5}
              placeholder="Enter post title"
            />
          </div>

          <div className="form-group">
            <label>Content *</label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              required
              minLength={20}
              placeholder="Write your blog post content here..."
              rows="10"
            />
          </div>

          {/* Image Upload Field */}
          <div className="form-group">
            <label>Featured Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: "block", marginTop: "5px" }}
            />
            <small
              style={{ color: "#666", display: "block", marginTop: "5px" }}
            >
              Supported formats: JPG, PNG, GIF. Max size: 5MB
            </small>
            {imagePreview && (
              <div style={{ marginTop: "10px" }}>
                <img
                  src={imagePreview}
                  alt="Preview"
                  style={{
                    maxWidth: "200px",
                    maxHeight: "200px",
                    borderRadius: "5px",
                    border: "1px solid #ddd",
                  }}
                />
              </div>
            )}
            {uploadingImage && (
              <div style={{ marginTop: "10px", color: "#007bff" }}>
                Uploading image...
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Categories (comma separated)</label>
            <input
              type="text"
              name="categories"
              value={formData.categories}
              onChange={handleChange}
              placeholder="Technology, Programming, React"
            />
          </div>

          <div className="form-group">
            <label>Tags (comma separated)</label>
            <input
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              placeholder="javascript, react, nodejs"
            />
          </div>

          <div className="form-group">
            <label>Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || uploadingImage}
            >
              {loading || uploadingImage
                ? "Saving..."
                : isEditing
                  ? "Update Post"
                  : "Create Post"}
            </button>
            <button
              type="button"
              className="btn"
              style={{ background: "#6c757d", color: "white" }}
              onClick={() => navigate("/dashboard")}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePostPage;
