import React, { useState, useEffect, useRef } from 'react';
import ReactPlayer from 'react-player';
import { useNavigate, useLocation } from 'react-router-dom';
import Chatbot from './Chatbot';
import './ViewCourse.css'
const ViewCourse = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { course, courseId, videoIndex, fromRecommendation } = location.state || {};
    
    const [currentVideoIndex, setCurrentVideoIndex] = useState(videoIndex || 0);

    const [totalSeconds, setTotalSeconds] = useState(0);
    const [progress, setProgress] = useState(0);
    const [isTracking, setIsTracking] = useState(false);
    const [mcqs, setMcqs] = useState([]);
    const [score, setScore] = useState(null);
    const [attendanceRecorded, setAttendanceRecorded] = useState(false);
    const [showQuizPopup, setShowQuizPopup] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [isPlaying, setIsPlaying] = useState(false);
    const [quizCompleted, setQuizCompleted] = useState(false);
    const [finalQuizPopup, setFinalQuizPopup] = useState(false);
    const [finalMCQs, setFinalMCQs] = useState([]);
    const [finalScore, setFinalScore] = useState(null);
    const [finalQuizCompleted, setFinalQuizCompleted] = useState(false);
    const [showChatbot, setShowChatbot] = useState(false);

    const token = localStorage.getItem('token');
    //const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
    const videoUrls = course?.videos || [];
    if (videoUrls.length === 0) {
        console.error("No videos available for this course.");
    }
    

    const timerRef = useRef(null);
    const playerRef = useRef(null);
    const [videoDuration, setVideoDuration] = useState(0);
    useEffect(() => {
        if (fromRecommendation) {
            console.log("User came from recommended course section.");
            // Maybe show a tooltip, welcome message, or auto-play
        }
    }, []);
    useEffect(() => {
        if (fromRecommendation) {
            setIsPlaying(true);
            startTimer();
        }
    }, [fromRecommendation]);
    
    
    const startTimer = () => {
        if (!isTracking) {
            setIsTracking(true);
            timerRef.current = setInterval(() => {
                setTotalSeconds(prev => prev + 1);
            }, 1000);
        }
    };

    const stopTimer = () => {
        clearInterval(timerRef.current);
        setIsTracking(false);
    };

    const recordAttendance = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/record-attendance', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ course_id: course.id, duration: totalSeconds, completed: true })
            });
            if (response.ok) {
                setAttendanceRecorded(true);
                console.log('Attendance recorded successfully.');
            }
        } catch (error) {
            console.error('Error recording attendance:', error);
        }
    };

    // Handle progress tracking and quiz popup
    useEffect(() => {
        console.log('Course Data:', course);
        if (!course) {
            alert('No course content found. Redirecting...');
            navigate('/userdashboard');
            return;
        }
        if (fromRecommendation) {
            setShowQuizPopup(false);  // Reset quiz popup when coming from a recommendation
        }
        const halfwayPoint = videoDuration / 2;
    
        // Make sure the quiz doesn't show until the video starts playing
        if (isPlaying) {
            const progressPercent = Math.min((totalSeconds / videoDuration) * 100, 100);
            setProgress(progressPercent);
    
            if (totalSeconds >= halfwayPoint && !showQuizPopup && !quizCompleted) {
                setShowQuizPopup(true);
                setIsPlaying(false);
                stopTimer();
            }
    
            if (totalSeconds >= videoDuration && !attendanceRecorded) {
                recordAttendance();
            }
        }
    
    }, [totalSeconds, videoDuration, isPlaying, showQuizPopup, quizCompleted, attendanceRecorded, course, navigate]);

    const generateMCQ = async (videoTitle) => {
        setLoading(true);
        setError('');
        console.log(`Generating MCQs for video: ${videoTitle}`); // Log the current video title
        try {
            const response = await fetch('http://localhost:5000/generate-mcq', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: videoTitle }), // Use videoTitle instead of course name
            });

            if (!response.ok) throw new Error('Failed to generate MCQs');
            const data = await response.json();
            setMcqs(data.mcqs);
        } catch (error) {
            setError('Error generating MCQs. Please try again.');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const generateFinalMCQ = () => {
        const currentVideoTitle = videoUrls[currentVideoIndex]?.title || "Untitled Video";
        console.log(`Navigating to final assessment for video: ${currentVideoTitle}`); // Log the current video title
        navigate('/final-assessment', {
            state: {
                course: course,
                courseId: course.id,
                videoTitle: currentVideoTitle,
                videoIndex: currentVideoIndex, // ✅ This was missing
                videoUrls: videoUrls           // ✅ This is good
            }
        });
    };


    const submitAnswers = () => {
        let tempScore = 0;
        mcqs.forEach((mcq, index) => {
            const selected = document.querySelector(`input[name="question${index}"]:checked`);
            if (selected && parseInt(selected.value) === mcq.correct_answer) {
                tempScore++;
            }
        });
        setScore(tempScore);

        setTimeout(() => {
            setShowQuizPopup(false);
            setMcqs([]);
            setScore(null);
            setQuizCompleted(true);
            setIsPlaying(true);
            startTimer();
        }, 3000);
    };

    const handleVideoEnd = () => {
        // Show final quiz when video ends
        setFinalQuizPopup(true);
        setIsPlaying(false);
    };

    useEffect(() => {
        if (finalQuizCompleted) {
            // Automatically move to next video when final quiz is completed
            if (currentVideoIndex < videoUrls.length - 1) {
                setCurrentVideoIndex(prev => prev + 1); // Move to next video
                setFinalQuizCompleted(false); // Reset for next video
                setQuizCompleted(false); // Reset mid-quiz completion flag
            }
        }
    }, [finalQuizCompleted, currentVideoIndex, videoUrls.length]);



    return (
        <div className="container py-5">
            
            <div className="d-flex justify-content-between align-items-start mb-4">
                <div>
                    <h1><i className="fas fa-book-open me-2"></i>{course?.name}</h1>
                    <div className="d-flex align-items-center mt-2">
                        <span className="badge bg-light text-dark me-2">
                            <i className="fas fa-clock me-1"></i>{course?.duration} minutes
                        </span>
                    </div>
                </div>
                <button onClick={() => navigate('/userdashboard')} className="btn btn-primary">
                    <i className="fas fa-arrow-left me-1"></i> Back To Dashboard
                </button>
            </div>

            <div className="timer-display mb-4">
                <h5>Elapsed Time: {totalSeconds} seconds</h5>
            </div>

            <div className="progress-container mb-4">
                <div className="d-flex justify-content-between mb-2">
                    <h5><i className="fas fa-chart-line me-2 text-primary"></i>Your Progress</h5>
                    <span className="text-primary fw-bold">{Math.min(progress, 100).toFixed(0)}% Complete</span>
                </div>
                <div className="progress" style={{ height: '10px' }}>
                    <div className="progress-bar bg-primary" style={{ width: `${Math.min(progress, 100)}%` }}></div>
                </div>
            </div>

            {/* About Course Section */}
            <div className="about-course mb-4">
                <h4 className="section-heading">About Course</h4>
                <p className="section-description">{course?.description || "No description available."}</p>
            </div>

            {/* Course Content Section */}
            <div className="course-content mb-4">
                <h4 className="section-heading">Course Content</h4>
                <ul className="video-list">
                    {videoUrls.map((video, index) => (
                        <li key={index} className={`video-item ${index === currentVideoIndex ? 'active' : ''}`}>
                            {video.title}
                        </li>
                    ))}
                </ul>
            </div>


            {/* Video Player */}
            <div className="video-wrapper position-relative mb-4" style={{ maxWidth: '100%', aspectRatio: '16/9' }}>
                {videoUrls.length > 0 && (
                    <ReactPlayer
                        ref={playerRef}
                        url={videoUrls[currentVideoIndex]?.url}
                        width="100%"
                        height="100%"
                        controls
                        playing={isPlaying}
                        onPlay={() => {
                            setIsPlaying(true);
                            startTimer();
                            console.log(`Video started: ${videoUrls[currentVideoIndex]?.title}`); // Log video title on play
                        }}
                        onPause={() => {
                            setIsPlaying(false);
                            stopTimer();
                            console.log(`Video paused: ${videoUrls[currentVideoIndex]?.title}`); // Log video title on pause
                        }}
                        onEnded={handleVideoEnd}
                        onDuration={(duration) => {
                            console.log("Actual video duration set:", duration);
                            setVideoDuration(duration);
                        }}
                    />
                )}

                {/* Mid-Quiz Popup */}
                {showQuizPopup && (
                    <div className="quiz-popup-overlay d-flex flex-column justify-content-center align-items-center text-center p-4"
                        style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            backgroundColor: 'rgba(0, 0, 0, 0.85)',
                            color: '#fff',
                            zIndex: 10,
                        }}
                    >
                        <h4 className="mb-3">Mid-Quiz: Test Your Knowledge</h4>

                        {loading && <p>Loading MCQs...</p>}
                        {error && <div className="alert alert-danger">{error}</div>}

                        {!loading && mcqs.length === 0 && (
                            <button onClick={() => generateMCQ(videoUrls[currentVideoIndex]?.title)} className="btn btn-primary mb-3">
                                <i className="fas fa-plus-circle me-1"></i> Generate MCQs
                            </button>
                        )}

                        {mcqs.map((mcq, index) => (
                            <div key={index} className="mb-3 text-start w-100">
                                <h5>Q{index + 1}: {mcq.question}</h5>
                                {mcq.options.map((option, i) => (
                                    <div key={i}>
                                        <input type="radio" name={`question${index}`} value={i} id={`q${index}_opt${i}`} />
                                        <label htmlFor={`q${index}_opt${i}`} className="ms-2">{option}</label>
                                    </div>
                                ))}
                            </div>
                        ))}

                        {mcqs.length > 0 && (
                            <button onClick={submitAnswers} className="btn btn-success mt-3">
                                Submit Answers
                            </button>
                        )}
                        {score !== null && (
                            <div className="mt-3">
                                <h5>Your Score: {score}/{mcqs.length}</h5>
                                <p>Resuming video shortly...</p>
                            </div>
                        )}
                    </div>
                )}
                {finalQuizPopup && (
                    <div className="quiz-popup-overlay d-flex flex-column justify-content-center align-items-center text-center p-4 animate__animated animate__fadeIn"
                        style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            backgroundColor: 'rgba(0, 0, 0, 0.85)',
                            color: '#fff',
                            zIndex: 10,
                        }}>
                        <h3>Final Assessment</h3>
                        <p>Test your knowledge for the final evaluation!</p>
                        <button onClick={generateFinalMCQ} className="btn btn-primary">
                            Start Final Quiz
                        </button>
                    </div>
                )}
            </div>
            {/* About Course */}


            {/* Chatbot Toggle Button */}
            <div
                style={{
                    position: 'fixed',
                    bottom: '20px',
                    right: '20px',
                    zIndex: 1000,
                    cursor: 'pointer',
                }}
                onClick={() => setShowChatbot((prev) => !prev)}
            >
                <img
                    src="https://img.freepik.com/free-vector/chatbot-chat-message-vectorart_78370-4104.jpg?semt=ais_hybrid&w=740" // Ensure this image exists in your public folder
                    alt="Chatbot"
                    style={{ width: '60px', height: '60px' }}
                />
            </div>
            {/* Chatbot Popup */}
            {showChatbot && (
                <div>
                    <Chatbot />
                </div>
            )}
        </div>
    );
};

export default ViewCourse;
