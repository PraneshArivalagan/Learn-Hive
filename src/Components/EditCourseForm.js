import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

const EditCourseForm = () => {
  const { courseId } = useParams();  // Access courseId from URL
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate(); // For navigation after successful update

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`http://localhost:5000/api/course/${courseId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setCourse(res.data);
      } catch (err) {
        alert("Failed to load course data.");
      }
    };
    fetchCourse();
  }, [courseId]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    const form = e.target;

    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      return;
    }

    const updatedCourse = {
      name: form.name.value,
      description: form.description.value,
      contents: course.contents,
      duration: course.videos.reduce((acc, vid) => acc + Number(vid.duration), 0) + " minutes",
      videos: course.videos.map((vid) => ({
        title: vid.title,
        url: vid.url,
        content: vid.content, // Using content for description
        duration: vid.duration
      })),
      thumbnail: course.thumbnail,
      difficulty: form.difficulty.value,
      category: form.category.value,
    };
    
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await axios.put(`http://localhost:5000/api/update_course/${courseId}`, updatedCourse, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      alert(res.data.message || "Course updated!");
      navigate("/courses"); // Redirect to the courses page after update
    } catch (err) {
      console.error("Error updating course:", err);
      alert(err.response?.data?.message || "Update failed!");
    } finally {
      setLoading(false);
    }
  };

  const handleVideoChange = (index, key, value) => {
    setCourse((prev) => {
      const newVideos = [...prev.videos];
      newVideos[index][key] = value; // update the specific field
      return { ...prev, videos: newVideos };
    });
  };

  const handleContentChange = (e) => {
    setCourse(prev => ({ ...prev, contents: e.target.value }));
  };

  if (!course) return <div>Loading...</div>;

  return (
    <div className="container py-5">
      <div className="col-lg-8 mx-auto">
        <form className="needs-validation" noValidate onSubmit={handleUpdate}>
          {/* Name */}
          <div className="mb-3">
            <label className="form-label fw-bold">Course Name</label>
            <input type="text" className="form-control" name="name" defaultValue={course.name} required />
          </div>

          {/* Description */}
          <div className="mb-3">
            <label className="form-label fw-bold">Description</label>
            <textarea className="form-control" name="description" defaultValue={course.description}></textarea>
          </div>

          {/* Contents */}
          <div className="mb-3">
            <label className="form-label fw-bold">Contents</label>
            <textarea className="form-control" rows="6" value={course.contents} onChange={handleContentChange} required></textarea>
          </div>

          {/* Videos */}
          <div className="mb-3">
            <label className="form-label fw-bold">Videos</label>
            {course.videos.map((video, index) => (
              <div key={index} className="border p-3 mb-3 bg-light rounded">
                <input type="text" className="form-control mb-2" placeholder="Title"
                  value={video.title} onChange={(e) => handleVideoChange(index, 'title', e.target.value)} required />
                <input type="url" className="form-control mb-2" placeholder="URL"
                  value={video.url} onChange={(e) => handleVideoChange(index, 'url', e.target.value)} required />
                <input type="number" className="form-control mb-2" placeholder="Duration"
                  value={video.duration} onChange={(e) => handleVideoChange(index, 'duration', e.target.value)} required />
                <textarea className="form-control" placeholder="Description"
                  value={video.content} onChange={(e) => handleVideoChange(index, 'content', e.target.value)} required />
              </div>
            ))}
          </div>

          {/* Difficulty */}
          <div className="mb-3">
            <label className="form-label fw-bold">Difficulty</label>
            <select className="form-select" name="difficulty" defaultValue={course.difficulty}>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          {/* Category */}
          <div className="mb-3">
            <label className="form-label fw-bold">Category</label>
            <select className="form-select" name="category" defaultValue={course.category}>
              <option value="web">Web Development</option>
              <option value="mobile">Mobile Development</option>
              <option value="data">Data Science</option>
              <option value="design">Design</option>
              <option value="business">Business</option>
              <option value="marketing">Marketing</option>
            </select>
          </div>

          {/* Thumbnail Preview */}
          {course.thumbnail && (
            <div className="mb-3">
              <label className="form-label fw-bold">Thumbnail Preview</label>
              <img src={course.thumbnail} alt="Course thumbnail" className="img-fluid" />
            </div>
          )}

          {/* Submit */}
          <div className="d-grid">
            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
              {loading ? 'Updating...' : 'Update Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditCourseForm;
