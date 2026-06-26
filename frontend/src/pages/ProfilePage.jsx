import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { updateProfile } from "../services/authService";
import { toast } from "react-toastify";

const ProfilePage = () => {
  const { user, token, login } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    bio: "",
  });
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        bio: user.bio || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await updateProfile(formData);
      toast.success("Profile updated successfully!");

      // Update user in context
      if (response.data.user) {
        localStorage.setItem("user", JSON.stringify(response.data.user));
        login({ email: formData.email, password: "dummy" }); // Refresh context
        // Force reload user data
        window.location.reload();
      }
      setEditMode(false);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <div className="container loading">Loading...</div>;
  }

  return (
    <div className="container" style={{ maxWidth: "600px" }}>
      <div className="card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h2>My Profile</h2>
          {!editMode && (
            <button
              className="btn btn-primary"
              onClick={() => setEditMode(true)}
            >
              Edit Profile
            </button>
          )}
        </div>

        {editMode ? (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                disabled
                style={{ background: "#f0f0f0", cursor: "not-allowed" }}
              />
              <small style={{ color: "#666" }}>Email cannot be changed</small>
            </div>

            <div className="form-group">
              <label>Bio</label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                rows="4"
                placeholder="Tell us about yourself..."
                maxLength="500"
              />
              <small style={{ color: "#666" }}>
                {formData.bio?.length || 0}/500 characters
              </small>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="submit"
                className="btn btn-success"
                disabled={loading}
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                className="btn"
                style={{ background: "#6c757d", color: "white" }}
                onClick={() => {
                  setEditMode(false);
                  setFormData({
                    name: user.name || "",
                    email: user.email || "",
                    bio: user.bio || "",
                  });
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div>
            <div className="form-group">
              <label>
                <strong>Name</strong>
              </label>
              <p>{user.name || "Not set"}</p>
            </div>

            <div className="form-group">
              <label>
                <strong>Email</strong>
              </label>
              <p>{user.email}</p>
            </div>

            <div className="form-group">
              <label>
                <strong>Bio</strong>
              </label>
              <p>{user.bio || "No bio yet"}</p>
            </div>

            <div className="form-group">
              <label>
                <strong>Role</strong>
              </label>
              <p>
                <span
                  className="badge"
                  style={{
                    background: user.role === "admin" ? "#dc3545" : "#28a745",
                    color: "white",
                    padding: "2px 10px",
                    borderRadius: "15px",
                    fontSize: "14px",
                  }}
                >
                  {user.role || "user"}
                </span>
              </p>
            </div>

            <div className="form-group">
              <label>
                <strong>Member Since</strong>
              </label>
              <p>{new Date(user.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
