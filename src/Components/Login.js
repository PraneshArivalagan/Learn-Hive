import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://localhost:5000/api/login", {
        email,
        password,
      });

      console.log(response.data); // Debugging the response

      if (response.data.message === "Login successful") {
        const { user, token } = response.data;

        if (!user || !token) {
          setError("Unexpected server response. Missing user or token.");
          return;
        }

        // Save user and token to localStorage
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("jwtToken", token);
        localStorage.setItem("name", user.name);

        // Redirect to the user dashboard
        navigate("/userdashboard");
      } else {
        setError("Invalid credentials");
      }
    } catch (err) {
      console.error(err); // Log error to the console for debugging
      setError("Login failed. Try again.");
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <div className="card p-4 shadow-lg" style={{ width: "100%", maxWidth: "400px" }}>
        <h3 className="text-center mb-4">
          <i className="fas fa-sign-in-alt me-2"></i>Login
        </h3>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <div className="input-group">
              <span className="input-group-text">
                <i className="fas fa-envelope"></i>
              </span>
              <input
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="mb-3">
            <label className="form-label">Password</label>
            <div className="input-group">
              <span className="input-group-text">
                <i className="fas fa-lock"></i>
              </span>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary w-100">
            <i className="fas fa-sign-in-alt me-1"></i> Login
          </button>
        </form>
        <div className="text-center mt-3">
          Don't have an account? <Link to="/register">Register</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
