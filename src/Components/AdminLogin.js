import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Import useNavigate hook
import 'bootstrap/dist/css/bootstrap.min.css';
import 'animate.css/animate.min.css';
import './AdminLogin.css';

const AdminLogin = () => {
  const [passwordType, setPasswordType] = useState('password');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate(); // Initialize useNavigate

  const togglePassword = () => {
    setPasswordType(prevType => (prevType === 'password' ? 'text' : 'password'));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
  
    try {
      const response = await fetch("http://localhost:5000/api/admin_login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: username,
          password: password
        })
      });
  
      if (response.ok) {
        const data = await response.json();
        const token = data.token;  // Assuming backend returns { token: "..." }
        localStorage.setItem("token", token);  // Save token
        setError('');
        navigate('/admindashboard');  // Redirect after successful login
      } else {
        setError('Invalid username or password');
      }
    } catch (error) {
      console.error("Login error:", error);
      setError('Something went wrong. Try again later.');
    }
  };
  

  return (
    <div className="admin-login-wrapper">
      <div className="login-bg">
        <div className="container">
          <div className="login-container animate__animated animate__fadeIn">
            <div className="login-card">
              <div className="login-header">
                <img
                  src="https://thumbs.dreamstime.com/b/education-vector-logo-open-book-dictionary-textbook-notebook-graduation-hat-icon-modern-emblem-idea-concept-design-156632927.jpg"
                  alt="Admin Logo"
                  className="brand-logo animate__animated animate__bounceIn"
                />
                <h3 className="animate__animated animate__fadeInDown">
                  <i className="fas fa-lock me-2"></i> Secure Admin Portal
                </h3>
                <p className="mb-0 animate__animated animate__fadeIn animate__delay-1s">
                  Please authenticate to continue
                </p>
              </div>
              <div className="login-body">
                {error && (
                  <div className="alert alert-danger error-message" role="alert">
                    <i className="fas fa-exclamation-circle me-2"></i> {error}
                  </div>
                )}

                <form onSubmit={handleLogin} className="needs-validation" noValidate>
                  <div className="mb-3 animate__animated animate__fadeIn animate__delay-1s">
                    <label htmlFor="username" className="form-label">
                      <i className="fas fa-user me-1"></i> Username
                    </label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="fas fa-at"></i>
                      </span>
                      <input
                        type="text"
                        className="form-control"
                        id="username"
                        name="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Enter admin username"
                        required
                      />
                      <div className="invalid-feedback">Please provide a valid username.</div>
                    </div>
                  </div>

                  <div className="mb-4 animate__animated animate__fadeIn animate__delay-2s">
                    <label htmlFor="password" className="form-label">
                      <i className="fas fa-key me-1"></i> Password
                    </label>
                    <div className="input-group">
                      <span className="input-group-text">
                        <i className="fas fa-lock"></i>
                      </span>
                      <input
                        type={passwordType}
                        className="form-control"
                        id="password"
                        name="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        required
                      />
                      <span
                        className="input-group-text password-toggle"
                        onClick={togglePassword}
                        style={{ cursor: 'pointer' }}
                      >
                        <i className={passwordType === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash'}></i>
                      </span>
                      <div className="invalid-feedback">Please provide a password.</div>
                    </div>
                  </div>

                  <div className="d-grid mb-3 animate__animated animate__fadeIn animate__delay-3s">
                    <button type="submit" className="btn btn-login btn-primary">
                      <i className="fas fa-sign-in-alt me-2"></i> Login
                    </button>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mb-3 animate__animated animate__fadeIn animate__delay-3s">
                    <div className="form-check">
                      <input className="form-check-input" type="checkbox" id="rememberMe" name="remember" />
                      <label className="form-check-label" htmlFor="rememberMe">
                        Remember me
                      </label>
                    </div>
                    <a href="#" className="text-primary">Forgot password?</a>
                  </div>

                  <div className="divider animate__animated animate__fadeIn animate__delay-4s">
                    <span className="divider-text">OR</span>
                  </div>

                  <div className="text-center animate__animated animate__fadeIn animate__delay-4s">
                    <p className="mb-3">Sign in with</p>
                    <div className="d-flex justify-content-center gap-3">
                      <a href="#" className="btn btn-outline-primary rounded-circle p-2">
                        <i className="fab fa-google"></i>
                      </a>
                      <a href="#" className="btn btn-outline-primary rounded-circle p-2">
                        <i className="fab fa-microsoft"></i>
                      </a>
                      <a href="#" className="btn btn-outline-primary rounded-circle p-2">
                        <i className="fab fa-apple"></i>
                      </a>
                    </div>
                  </div>
                </form>
              </div>
            </div>

            <div className="footer-links animate__animated animate__fadeIn animate__delay-5s">
              <a href="#">
                <i className="fas fa-shield-alt me-1"></i> Security Policy
              </a>{' '}
              &middot;
              <a href="#">
                <i className="fas fa-question-circle me-1"></i> Help Center
              </a>{' '}
              &middot;
              <a href="#">
                <i className="fas fa-envelope me-1"></i> Contact Support
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
