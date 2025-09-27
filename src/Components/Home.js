import React from "react";
import "./Home.css";

const Home = () => {
  return (
    <>
      {/* Navigation */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm w-100">
        <div className="container-fluid px-4">
          {/* Logo */}
          <a className="navbar-brand fw-bold text-primary d-flex align-items-center" href="#">
            <i className="fas fa-graduation-cap me-2"></i>E-Learning
          </a>

          {/* Toggler for mobile view */}
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          {/* Nav items */}
          <div className="collapse navbar-collapse justify-content-between" id="navbarNav">
            <ul className="navbar-nav ms-3">
              <li className="nav-item">
                <a className="nav-link active" href="#">Home</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#">Courses</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#">Features</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#">About</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#">Contact</a>
              </li>
            </ul>

            {/* Auth buttons aligned to the right */}
            <div className="auth-buttons d-flex">
              <a href="/adminlogin" className="btn btn-outline-primary animate__animated animate__fadeIn">
                <i className="fas fa-user-shield me-1"></i> Admin
              </a>
              <a href="/login" className="btn btn-outline-primary animate__animated animate__fadeIn animate__delay-1s ms-2">
                <i className="fas fa-sign-in-alt me-1"></i> Login
              </a>
              <a href="/register" className="btn btn-primary animate__animated animate__fadeIn animate__delay-2s ms-2">
                <i className="fas fa-user-plus me-1"></i> Register
              </a>
            </div>
          </div>
        </div>
      </nav>


      {/* Hero Section */}
      <section className="hero-section text-white text-center">
        <div className="container">
          <h1 className="display-4 fw-bold mb-4 animate__animated animate__fadeInDown">
            Unlock Your Potential With E-Learning
          </h1>
          <p className="lead mb-5 animate__animated animate__fadeIn animate__delay-1s">
            Access thousands of courses taught by industry experts. Learn anytime, anywhere.
          </p>
          <div className="hero-cta animate__animated animate__fadeIn animate__delay-2s">
            <a href="/register" className="btn btn-primary btn-lg me-2">
              <i className="fas fa-rocket me-2"></i> Get Started Free
            </a>
            <a href="#" className="btn btn-outline-light btn-lg">
              <i className="fas fa-play-circle me-2"></i> How It Works
            </a>
          </div>
        </div>
      </section>

      {/* Wave Divider */}
      <div className="wave-divider">
        <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path d="..." opacity=".25" fill="#f8f9fa"></path>
          <path d="..." opacity=".5" fill="#f8f9fa"></path>
          <path d="..." fill="#f8f9fa"></path>
        </svg>
      </div>

      {/* Add additional sections here... */}
      {/* Features Section */}
      <section className="container mb-5">
        <div className="row g-4">
          <div className="col-md-4 animate__animated animate__fadeInUp">
            <div className="feature-card p-4 text-center">
              <div className="feature-icon">
                <i className="fas fa-laptop-code"></i>
              </div>
              <h4 className="mb-3">Expert Courses</h4>
              <p className="text-muted">Learn from industry professionals with real-world experience in their fields.</p>
            </div>
          </div>
          <div className="col-md-4 animate__animated animate__fadeInUp animate__delay-1s">
            <div className="feature-card p-4 text-center">
              <div className="feature-icon">
                <i className="fas fa-user-clock"></i>
              </div>
              <h4 className="mb-3">Learn at Your Pace</h4>
              <p className="text-muted">Access courses anytime, anywhere with our flexible learning platform.</p>
            </div>
          </div>
          <div className="col-md-4 animate__animated animate__fadeInUp animate__delay-2s">
            <div className="feature-card p-4 text-center">
              <div className="feature-icon">
                <i className="fas fa-certificate"></i>
              </div>
              <h4 className="mb-3">Earn Certificates</h4>
              <p className="text-muted">Get recognized for your achievements with shareable certificates.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Courses */}
      <section className="container mb-5">
        <div className="text-center mb-5">
          <h2 className="fw-bold animate__animated animate__fadeIn">Popular Courses</h2>
          <p className="lead text-muted animate__animated animate__fadeIn animate__delay-1s">Start learning with our most popular courses</p>
        </div>
        <div className="row g-4">
          <div className="col-md-4 animate__animated animate__fadeInUp">
            <div className="course-card">
              <img src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1470&q=80" className="img-fluid" alt="Web Development" />
              <div className="p-4">
                <span className="badge bg-primary course-badge">Bestseller</span>
                <h5>Web Development Bootcamp</h5>
                <p className="text-muted">Master HTML, CSS, JavaScript and modern frameworks</p>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-primary fw-bold">$99.99</span>
                  <span className="text-muted"><i className="fas fa-star text-warning"></i> 4.8</span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-4 animate__animated animate__fadeInUp animate__delay-1s">
            <div className="course-card">
              <img src="https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=765&q=80" className="img-fluid" alt="Data Science" />
              <div className="p-4">
                <span className="badge bg-success course-badge">New</span>
                <h5>Data Science Fundamentals</h5>
                <p className="text-muted">Learn Python, Pandas, NumPy and data visualization</p>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-primary fw-bold">$129.99</span>
                  <span className="text-muted"><i className="fas fa-star text-warning"></i> 4.9</span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-4 animate__animated animate__fadeInUp animate__delay-2s">
            <div className="course-card">
              <img src="https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=1470&q=80" className="img-fluid" alt="Mobile Development" />
              <div className="p-4">
                <h5>Mobile App Development</h5>
                <p className="text-muted">Build iOS and Android apps with React Native</p>
                <div className="d-flex justify-content-between align-items-center">
                  <span className="text-primary fw-bold">$89.99</span>
                  <span className="text-muted"><i className="fas fa-star text-warning"></i> 4.7</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="text-center mt-4 animate__animated animate__fadeIn animate__delay-3s">
          <a href="#" className="btn btn-outline-primary">
            <i className="fas fa-book-open me-2"></i> Browse All Courses
          </a>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-light py-5 mb-5">
        <div className="container">
          <div className="row text-center">
            <div className="col-md-3 animate__animated animate__fadeIn">
              <div className="stats-number">10,000+</div>
              <div className="stats-label">Students Enrolled</div>
            </div>
            <div className="col-md-3 animate__animated animate__fadeIn animate__delay-1s">
              <div className="stats-number">500+</div>
              <div className="stats-label">Courses Available</div>
            </div>
            <div className="col-md-3 animate__animated animate__fadeIn animate__delay-2s">
              <div className="stats-number">200+</div>
              <div className="stats-label">Expert Instructors</div>
            </div>
            <div className="col-md-3 animate__animated animate__fadeIn animate__delay-3s">
              <div className="stats-number">24/7</div>
              <div className="stats-label">Learning Access</div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="container mb-5">
        <div className="text-center mb-5">
          <h2 className="fw-bold animate__animated animate__fadeIn">What Our Students Say</h2>
          <p className="lead text-muted animate__animated animate__fadeIn animate__delay-1s">Success stories from our community</p>
        </div>
        <div className="row g-4">
          <div className="col-md-4 animate__animated animate__fadeInUp">
            <div className="feature-card p-4">
              <div className="d-flex align-items-center mb-3">
                <img src="https://randomuser.me/api/portraits/women/32.jpg" className="rounded-circle me-3" width="60" alt="Student" />
                <div>
                  <h5 className="mb-0">Sarah Johnson</h5>
                  <small className="text-muted">Web Development Student</small>
                </div>
              </div>
              <p className="text-muted">"The courses are well-structured and the instructors are knowledgeable. I landed my first developer job after completing the bootcamp!"</p>
              <div className="text-warning">
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
              </div>
            </div>
          </div>

          <div className="col-md-4 animate__animated animate__fadeInUp animate__delay-1s">
            <div className="feature-card p-4">
              <div className="d-flex align-items-center mb-3">
                <img src="https://randomuser.me/api/portraits/men/45.jpg" className="rounded-circle me-3" width="60" alt="Student" />
                <div>
                  <h5 className="mb-0">Michael Chen</h5>
                  <small className="text-muted">Data Science Student</small>
                </div>
              </div>
              <p className="text-muted">"The hands-on projects helped me build a strong portfolio. I now work as a data analyst at a Fortune 500 company."</p>
              <div className="text-warning">
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star-half-alt"></i>
              </div>
            </div>
          </div>

          <div className="col-md-4 animate__animated animate__fadeInUp animate__delay-2s">
            <div className="feature-card p-4">
              <div className="d-flex align-items-center mb-3">
                <img src="https://randomuser.me/api/portraits/women/68.jpg" className="rounded-circle me-3" width="60" alt="Student" />
                <div>
                  <h5 className="mb-0">Emily Rodriguez</h5>
                  <small className="text-muted">Mobile Development Student</small>
                </div>
              </div>
              <p className="text-muted">"The flexibility to learn at my own pace while working full-time was invaluable. I published my first app within 3 months!"</p>
              <div className="text-warning">
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Call to Action */}
      <section className="cta-section bg-primary text-white py-5 mb-5">
        <div className="container text-center">
          <h2 className="fw-bold mb-4 animate__animated animate__fadeIn">Ready to Start Learning?</h2>
          <p className="lead mb-5 animate__animated animate__fadeIn animate__delay-1s">
            Join thousands of students advancing their careers with our courses
          </p>
          <div className="animate__animated animate__fadeIn animate__delay-2s">
            <a href="/register" className="btn btn-signup btn-lg me-3">
              <i className="fas fa-user-plus me-2"></i> Sign Up Free
            </a>
            <a href="/login" className="btn btn-login btn-lg">
              <i className="fas fa-sign-in-alt me-2"></i> Login
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer py-5">
        <div className="container">
          <div className="row">
            <div className="col-lg-4 mb-4 mb-lg-0">
              <h5 className="text-uppercase mb-4">
                <i className="fas fa-graduation-cap me-2"></i> E-Learning
              </h5>
              <p>Empowering learners worldwide with accessible, high-quality education.</p>
              <div className="mt-4">
                <a href="#" className="text-white me-3"><i className="fab fa-facebook-f"></i></a>
                <a href="#" className="text-white me-3"><i className="fab fa-twitter"></i></a>
                <a href="#" className="text-white me-3"><i className="fab fa-instagram"></i></a>
                <a href="#" className="text-white me-3"><i className="fab fa-linkedin-in"></i></a>
                <a href="#" className="text-white"><i className="fab fa-youtube"></i></a>
              </div>
            </div>
            <div className="col-lg-2 col-md-6 mb-4 mb-md-0">
              <h6 className="text-uppercase mb-4">Learn</h6>
              <ul className="list-unstyled">
                <li className="mb-2"><a href="#" className="text-white">Courses</a></li>
                <li className="mb-2"><a href="#" className="text-white">Pricing</a></li>
                <li className="mb-2"><a href="#" className="text-white">Tutorials</a></li>
                <li className="mb-2"><a href="#" className="text-white">Blog</a></li>
              </ul>
            </div>
            <div className="col-lg-2 col-md-6 mb-4 mb-md-0">
              <h6 className="text-uppercase mb-4">Company</h6>
              <ul className="list-unstyled">
                <li className="mb-2"><a href="#" className="text-white">About Us</a></li>
                <li className="mb-2"><a href="#" className="text-white">Careers</a></li>
                <li className="mb-2"><a href="#" className="text-white">Instructors</a></li>
                <li className="mb-2"><a href="#" className="text-white">Contact</a></li>
              </ul>
            </div>
            <div className="col-lg-4">
              <h6 className="text-uppercase mb-4">Newsletter</h6>
              <p className="mb-4">Subscribe to get updates on new courses and offers.</p>
              <div className="input-group mb-3">
                <input type="email" className="form-control" placeholder="Your Email" />
                <button className="btn btn-outline-light" type="button">Subscribe</button>
              </div>
            </div>
          </div>
          <hr className="my-4 bg-light" />
          <div className="row align-items-center">
            <div className="col-md-6 text-center text-md-start">
              <p className="mb-0 small">&copy; 2023 E-Learning Platform. All rights reserved.</p>
            </div>
            <div className="col-md-6 text-center text-md-end">
              <a href="/admin" className="text-white small me-3">
                <i className="fas fa-user-shield me-1"></i> Admin Login
              </a>
              <a href="#" className="text-white small me-3">Privacy Policy</a>
              <a href="#" className="text-white small">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Home;
