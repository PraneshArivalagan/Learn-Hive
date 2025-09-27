import React, { useState, useEffect } from "react";
import "./UserDashboard.css";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import debounce from "lodash.debounce";

const UserDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [user, setUser] = useState(null);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [currentSection, setCurrentSection] = useState("courses");

  const itemsPerPage = 6;
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("jwtToken");

    if (storedUser && token) {
      setUser(JSON.parse(storedUser));

      // Fetch courses
      axios
        .get("http://localhost:5000/api/courses", {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((response) => {
          setCourses(response.data);
          setLoading(false);
        })
        .catch((error) => {
          console.error("Error fetching courses:", error.response?.data || error.message);
          setErrorMessage(error.response?.data?.message || "Failed to load courses. Please try again later.");
          setLoading(false);
          if (error.response?.status === 401) navigate("/login");
        });

      // Fetch certificates for the user
      axios
        .get("http://localhost:5000/api/user/certificates", {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((response) => {
          console.log("Certificates:", response.data);
          setCertificates(response.data);
        })
        .catch((error) => {
          console.error("Error fetching certificates:", error);
          setErrorMessage("Failed to load certificates. Please try again later.");
        });
    } else {
      navigate("/login");
    }
  }, [navigate]);

  const getInitial = () => {
    if (user?.name) {
      const nameParts = user.name.trim().split(" ");
      return nameParts.length > 1
        ? nameParts.map((part) => part[0].toUpperCase()).join("")
        : user.name[0].toUpperCase();
    }
    return "?";
  };

  const handleSearch = debounce((event) => {
    setSearchTerm(event.target.value);
    setCurrentPage(1);
  }, 300);

  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to logout?");
    if (confirmLogout) {
      localStorage.removeItem("user");
      localStorage.removeItem("jwtToken");
      navigate("/login");
    }
  };
  

  const filteredCourses = courses.filter((course) =>
    course.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredCourses.length / itemsPerPage);
  if (currentPage > totalPages && totalPages > 0) {
    setCurrentPage(totalPages);
  }

  const paginatedCourses = filteredCourses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const isCourseCompleted = (course) => {
    return certificates.some((cert) => cert.courseName === course.name);
  };



  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner">Loading...</div>
      </div>
    );
  }

  return (
    <div className="d-flex">
      {/* Sidebar */}
      <div className="sidebar" id="sidebar">
        <div className="sidebar-header">
          <h4>
            <i className="fas fa-graduation-cap me-2"></i>Learning Portal
          </h4>
        </div>
        <div className="user-profile">
          <div className="user-avatar">{getInitial()}</div>
          <div>
            <div className="fw-bold">{user?.name || "Student"}</div>
            <small>Student</small>
          </div>
        </div>
        <ul className="sidebar-menu">
          <li className="active">
            <a href="#" onClick={() => setCurrentSection("courses")}>
              <i className="fas fa-home me-2"></i>Dashboard
            </a>
          </li>
          <li>
            <a href="#" onClick={() => setCurrentSection("courses")}>
              <i className="fas fa-book me-2"></i>My Courses
            </a>
          </li>
          <li>
            <a href="#" onClick={() => setCurrentSection("certificates")}>
              <i className="fas fa-certificate me-2"></i>My Certificates
            </a>
          </li>
          <li><a href="#"><i className="fas fa-calendar-alt me-2"></i>Schedule</a></li>
          <li><a href="#"><i className="fas fa-chart-line me-2"></i>Progress</a></li>
          <li><a href="#"><i className="fas fa-cog me-2"></i>Settings</a></li>
          <li><a href="#" onClick={handleLogout}><i className="fas fa-sign-out-alt me-2"></i>Logout</a></li>
        </ul>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="mb-0">
            {currentSection === "courses" ? (
              <>
                <i className="fas fa-book-open me-2"></i>Available Courses
              </>
            ) : (
              <>
                <i className="fas fa-certificate me-2"></i>My Certificates
              </>
            )}
          </h2>
          <button className="btn btn-primary d-md-none" id="sidebarToggle">
            <i className="fas fa-bars"></i>
          </button>
        </div>

        {currentSection === "courses" ? (
          <>
            {/* Search and Filter */}
            <div className="row mb-4">
              <div className="col-md-6">
                <div className="input-group">
                  <span className="input-group-text">
                    <i className="fas fa-search"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search courses..."
                    value={searchTerm}
                    onChange={handleSearch}
                  />
                </div>
              </div>
            </div>

            {/* Display Courses */}
            <div className="row">
              {paginatedCourses.length > 0 ? (
                paginatedCourses.map((course) => (
                  <div className="col-md-4 mb-4" key={course.id}>
                    <div className="card shadow-sm h-100 border-0">
                      {course.thumbnail && (
                        <img
                          src={course.thumbnail}
                          className="card-img-top"
                          alt={`${course.name} thumbnail`}
                          style={{ height: "200px", objectFit: "cover" }}
                        />
                      )}
                      <div className="card-body d-flex flex-column">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                          <span className="badge bg-success">Course</span>
                          <span className="badge bg-info text-dark">{course.difficulty}</span>
                        </div>
                        {isCourseCompleted(course) && (
                          <div className="mb-2">
                            <span className="badge bg-primary">
                              <i className="fas fa-check-circle me-1"></i>Completed
                            </span>
                          </div>
                        )}

                        <h5 className="card-title">{course.name}</h5>
                        <p className="card-text text-muted flex-grow-1">
                          {course.description.length > 100
                            ? course.description.substring(0, 100) + "..."
                            : course.description}
                        </p>
                        <button
                          className="btn btn-outline-primary mt-auto w-100"
                          onClick={() => navigate("/view-course", { state: { course } })}
                        >
                          <i className="fas fa-play-circle me-2"></i>View Course
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-12">
                  <p className="text-center text-muted">No courses found</p>
                </div>
              )}
            </div>

            {/* Pagination */}
            <nav aria-label="Page navigation">
              <ul className="pagination">
                {Array.from({ length: totalPages }, (_, index) => (
                  <li
                    key={index + 1}
                    className={`page-item ${currentPage === index + 1 ? "active" : ""}`}
                  >
                    <button className="page-link" onClick={() => handlePageChange(index + 1)}>
                      {index + 1}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </>
        ) : (
          <div className="certificates-section">
            <h3>Your Certificates</h3>
            {certificates.length > 0 ? (
              certificates.map((cert) => (
                <div key={cert.id} className="certificate-card">
                  <h5>{cert.courseName}</h5>
                  <p>Issued on: {cert.issue_date}</p>
                  <a
                    href={`http://localhost:5000${cert.certificatePath}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View Certificate
                  </a>
                </div>
              ))
            ) : (
              <p>No certificates available yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
