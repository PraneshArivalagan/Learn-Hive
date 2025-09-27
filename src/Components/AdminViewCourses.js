import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom"; // Import Link for navigation
import axios from "axios";

const AdminViewCourses = () => {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get("http://localhost:5000/api/courses", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setCourses(response.data);
    } catch (error) {
      console.error("Error fetching courses:", error);
    }
  };

  const handleDelete = async (courseId) => {
    if (window.confirm("Are you sure you want to delete this course?")) {
      try {
        const token = localStorage.getItem("token");
        await axios.delete(`http://localhost:5000/api/courses/${courseId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setCourses((prevCourses) =>
          prevCourses.filter((course) => course.id !== courseId)
        );
        alert("Course deleted successfully");
      } catch (error) {
        console.error("Error deleting course:", error);
        alert("Failed to delete course");
      }
    }
  };

  return (
    <div className="container py-4">
      <h2>All Courses</h2>

      <div className="row">
        {courses.map((course) => (
          <div className="col-md-6 mb-4" key={course.id}>
            <div className="card h-100 shadow-sm">
              {course.thumbnail && (
                <img
                  src={course.thumbnail}
                  className="card-img-top"
                  alt={course.name}
                  style={{ height: "200px", objectFit: "cover" }}
                />
              )}
              <div className="card-body">
                <h5 className="card-title">{course.name}</h5>
                <p className="card-text">{course.description}</p>

                {/* Edit Link */}
                <Link to={`/courses/edit/${course.id}`} className="btn btn-warning me-2">
                  Edit
                </Link>
                <button
                  className="btn btn-danger mt-2"
                  onClick={() => handleDelete(course.id)}
                >
                  Delete Course
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminViewCourses;
