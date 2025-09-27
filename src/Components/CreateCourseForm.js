import React, { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'animate.css/animate.min.css';
import axios from 'axios';

const CreateCourseForm = () => {
  const [thumbnailSrc, setThumbnailSrc] = useState(null);
  const [contents, setContents] = useState('');
  const [loading, setLoading] = useState(false);

  const [videoUrls, setVideoUrls] = useState(['']);
  const [videoDurations, setVideoDurations] = useState([0]);
  const [videoTitles, setVideoTitles] = useState(['']);
  const [videoDescriptions, setVideoDescriptions] = useState(['']);

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setThumbnailSrc(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e) => e.preventDefault();

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      document.getElementById('thumbnail').files = e.dataTransfer.files;
      handleThumbnailChange({ target: { files: [file] } });
    }
  };

  // Updated handleVideoFieldChange
  const handleVideoFieldChange = (stateSetter, index, value) => {
    stateSetter(prevState => {
      const updated = [...prevState]; // Clone the previous state
      updated[index] = value;         // Update the value at the specific index
      return updated;                 // Return the updated state
    });
  };

  const addVideo = () => {
    setVideoUrls([...videoUrls, '']);
    setVideoDurations([...videoDurations, 0]);
    setVideoTitles([...videoTitles, '']);
    setVideoDescriptions([...videoDescriptions, '']);
  };

  const removeVideo = (index) => {
    setVideoUrls(videoUrls.filter((_, i) => i !== index));
    setVideoDurations(videoDurations.filter((_, i) => i !== index));
    setVideoTitles(videoTitles.filter((_, i) => i !== index));
    setVideoDescriptions(videoDescriptions.filter((_, i) => i !== index));
  };

  const calculateTotalDuration = () => {
    return videoDurations.reduce((acc, d) => acc + parseInt(d || 0), 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;

    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      return;
    }

    const formData = {
      name: form.name.value,
      description: form.description.value,
      contents,
      duration: calculateTotalDuration() + ' minutes',
      videos: videoUrls.map((url, index) => ({
        url,
        duration: parseInt(videoDurations[index]) || 0,
        title: videoTitles[index],
        content: videoDescriptions[index],
      })),
      thumbnail: thumbnailSrc,
      difficulty: form.difficulty.value,
      category: form.category.value,
    };

    try {
      setLoading(true);
      const res = await axios.post('http://localhost:5000/api/add_course', formData);
      alert(res.data.message);
      form.reset();
      setThumbnailSrc(null);
      setContents('');
      form.classList.remove('was-validated');
    } catch (error) {
      alert(error.response?.data?.message || 'Something went wrong!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="course-card animate__animated animate__fadeIn">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h3 className="mb-0"><i className="fas fa-plus-circle me-2"></i> Create New Course</h3>
              <a href="/admindashboard" className="btn btn-sm btn-light back-link">
                <i className="fas fa-arrow-left me-1"></i> Back to Dashboard
              </a>
            </div>
            <div className="card-body p-4">
              <form className="needs-validation" noValidate onSubmit={handleSubmit}>
                {/* Course Name */}
                <div className="mb-4">
                  <label htmlFor="name" className="form-label fw-bold">Course Name</label>
                  <input type="text" className="form-control" id="name" name="name" required />
                  <div className="invalid-feedback">Please provide a course name.</div>
                </div>

                {/* Description */}
                <div className="mb-4">
                  <label htmlFor="description" className="form-label fw-bold">Course Description</label>
                  <textarea className="form-control" id="description" name="description" rows="3"></textarea>
                </div>

                {/* Contents */}
                <div className="mb-4">
                  <label htmlFor="contents" className="form-label fw-bold">Course Contents</label>
                  <textarea
                    className="form-control"
                    id="contents"
                    name="contents"
                    rows="6"
                    placeholder="Enter detailed course contents here..."
                    value={contents}
                    onChange={(e) => setContents(e.target.value)}
                    required
                  ></textarea>
                  <div className="invalid-feedback">Please provide course contents.</div>
                </div>

                {/* Total Duration */}
                <div className="mb-4">
                  <label className="form-label fw-bold">Total Duration</label>
                  <input
                    type="number"
                    className="form-control"
                    value={calculateTotalDuration()}
                    readOnly
                  />
                </div>

                {/* Video Section */}
                <div className="mb-4">
                  <label className="form-label fw-bold">Video Sections</label>
                  {videoUrls.map((_, index) => (
                    <div key={index} className="border rounded p-3 mb-3 bg-light">
                      <input
                        type="text"
                        className="form-control mb-2"
                        placeholder={`Title for video ${index + 1}`}
                        value={videoTitles[index]}
                        onChange={(e) => handleVideoFieldChange(setVideoTitles, index, e.target.value)}
                        required
                      />
                      <input
                        type="url"
                        className="form-control mb-2"
                        placeholder={`Video URL ${index + 1}`}
                        value={videoUrls[index]}
                        onChange={(e) => handleVideoFieldChange(setVideoUrls, index, e.target.value)}
                        required
                      />
                      <input
                        type="number"
                        className="form-control mb-2"
                        placeholder={`Duration (minutes)`}
                        value={videoDurations[index]}
                        onChange={(e) => handleVideoFieldChange(setVideoDurations, index, e.target.value)}
                        required
                      />
                      <textarea
                        className="form-control mb-2"
                        placeholder={`Description for video ${index + 1}`}
                        value={videoDescriptions[index]}
                        onChange={(e) => handleVideoFieldChange(setVideoDescriptions, index, e.target.value)}
                        required
                      ></textarea>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => removeVideo(index)}
                        disabled={videoUrls.length === 1}
                      >
                        Remove Video
                      </button>
                    </div>
                  ))}
                  <button type="button" className="btn btn-secondary btn-sm" onClick={addVideo}>
                    <i className="fas fa-plus me-1"></i> Add Another Video
                  </button>
                </div>

                {/* Thumbnail Upload */}
                <div className="mb-4">
                  <label className="form-label fw-bold">Course Thumbnail</label>
                  <div className="file-upload">
                    <div
                      className="file-upload-btn"
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                    >
                      <i className="fas fa-cloud-upload-alt fa-2x mb-2 text-primary"></i>
                      <p className="mb-1">Drag & drop your thumbnail here or click to browse</p>
                      <input
                        type="file"
                        className="file-upload-input"
                        id="thumbnail"
                        name="thumbnail"
                        accept="image/*"
                        onChange={handleThumbnailChange}
                      />
                    </div>
                  </div>
                  {thumbnailSrc && (
                    <img
                      className="thumbnail-preview mt-3"
                      src={thumbnailSrc}
                      alt="Thumbnail preview"
                      style={{ maxWidth: '100%', height: 'auto' }}
                    />
                  )}
                </div>

                {/* Difficulty Level */}
                <div className="mb-4">
                  <label htmlFor="difficulty" className="form-label fw-bold">Difficulty Level</label>
                  <select className="form-select" id="difficulty" name="difficulty">
                    <option value="beginner">Beginner</option>
                    <option value="intermediate" selected>Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>

                {/* Category */}
                <div className="mb-4">
                  <label htmlFor="category" className="form-label fw-bold">Category</label>
                  <select className="form-select" id="category" name="category">
                    <option value="web">Web Development</option>
                    <option value="mobile">Mobile Development</option>
                    <option value="data">Data Science</option>
                    <option value="design">Design</option>
                    <option value="business">Business</option>
                    <option value="marketing">Marketing</option>
                  </select>
                </div>

                {/* Submit */}
                <div className="d-grid mt-4">
                  <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                    {loading ? 'Loading...' : 'Create Course'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateCourseForm;
