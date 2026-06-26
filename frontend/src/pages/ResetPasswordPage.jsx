import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { resetPassword } from "../services/authService";
import { toast } from "react-toastify";

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  console.log("Token from URL:", token);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      setError("No reset token provided");
    } else {
      console.log("Token found:", token);
    }
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log("Form submitted");
    console.log("Token:", token);
    console.log("Password:", password);
    console.log("Confirm Password:", confirmPassword);

    if (!token) {
      setError("Invalid or missing reset token");
      toast.error("Invalid or missing reset token");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setLoading(true);
    setError("");

    try {
      console.log("Calling resetPassword with:", {
        token,
        password,
        confirmPassword,
      });
      const response = await resetPassword(token, password, confirmPassword);
      console.log("Reset password response:", response);

      toast.success("Password reset successful!");

      if (response.token) {
        localStorage.setItem("token", response.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        navigate("/dashboard");
      } else {
        navigate("/login");
      }
    } catch (error) {
      console.error("Reset password error:", error);
      const message =
        error.response?.data?.message || "Failed to reset password";
      toast.error(message);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (error === "No reset token provided") {
    return (
      <div
        className="container"
        style={{ maxWidth: "400px", marginTop: "50px" }}
      >
        <div className="card" style={{ textAlign: "center", padding: "40px" }}>
          <h2>Invalid Request</h2>
          <p style={{ color: "#666", marginTop: "15px" }}>
            No reset token was provided. Please request a new password reset
            link.
          </p>
          <Link
            to="/forgot-password"
            className="btn btn-primary"
            style={{ marginTop: "20px" }}
          >
            Request New Link
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: "400px", marginTop: "50px" }}>
      <div className="card">
        <h2>Reset Password</h2>
        <p style={{ color: "#666", marginBottom: "20px" }}>
          Enter your new password below.
        </p>
        {error && (
          <div
            style={{
              background: "#f8d7da",
              color: "#721c24",
              padding: "10px",
              borderRadius: "5px",
              marginBottom: "15px",
            }}
          >
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>New Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              placeholder="Enter new password"
            />
          </div>
          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              placeholder="Confirm new password"
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </form>
        <p style={{ marginTop: "15px" }}>
          <Link to="/login">Back to Login</Link>
        </p>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
