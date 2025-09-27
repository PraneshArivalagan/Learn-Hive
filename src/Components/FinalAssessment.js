import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const FinalAssessment = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { course, courseId, videoTitle, videoIndex, videoUrls } = location.state || {};

    const [finalMCQs, setFinalMCQs] = useState([]);
    const [selectedAnswers, setSelectedAnswers] = useState({});
    const [finalScore, setFinalScore] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [recommendations, setRecommendations] = useState([]);
    const [showRecommendations, setShowRecommendations] = useState(false);

    const token = localStorage.getItem('jwtToken');

    const isTokenExpired = (token) => {
        try {
            const decoded = jwtDecode(token);
            return decoded.exp < Date.now() / 1000;
        } catch {
            return true;
        }
    };

    useEffect(() => {
        if (!token || isTokenExpired(token)) {
            alert('Your session has expired. Please log in again.');
            navigate('/login');
            return;
        }

        const fetchFinalMCQs = async () => {
            if (finalMCQs.length === 0) {
                setLoading(true);
                try {
                    const response = await fetch('http://localhost:5000/generate-final-mcq', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ content: videoTitle }),
                    });
                    if (!response.ok) throw new Error('Failed to generate final MCQs');
                    const { mcqs } = await response.json();
                    setFinalMCQs(mcqs);
                } catch (error) {
                    console.error('Error fetching final MCQs:', error);
                    setError('Failed to load questions. Please try again.');
                } finally {
                    setLoading(false);
                }
            }
        };

        if (videoTitle) {
            fetchFinalMCQs();
        } else {
            navigate('/user-dashboard');
        }
    }, [videoTitle, navigate, token]);

    const handleAnswerChange = (questionIndex, optionIndex) => {
        setSelectedAnswers(prev => ({
            ...prev,
            [questionIndex]: optionIndex
        }));
    };

    const submitFinalAnswers = async (e) => {
        e.preventDefault();
    
        if (!finalMCQs || finalMCQs.length === 0) {
            alert("There was an issue loading the quiz data.");
            return;
        }
    
        let score = 0;
        finalMCQs.forEach((mcq, index) => {
            if (selectedAnswers[index] === mcq.correct_answer) {
                score++;
            }
        });
    
        setFinalScore(score);
    
        // 🔹 Save this video's quiz score in localStorage
        const storedScores = JSON.parse(localStorage.getItem('quizScores')) || [];
        const updatedScores = [...storedScores, { title: videoTitle, score, total: finalMCQs.length }];
        localStorage.setItem('quizScores', JSON.stringify(updatedScores));
    
        const passThreshold = Math.ceil(finalMCQs.length * 0.6);
        
        if (score >= passThreshold) {
            alert('You passed the final assessment! Here are some recommended courses.');
            await fetchRecommendations();
            setShowRecommendations(true);
        } else {
            alert('You did not pass. Please try again.');
            navigate('/view-course', {
                state: {
                    course,
                    courseId,
                    videoIndex,
                    videoUrls,
                    content: videoUrls[videoIndex].title,
                }
            });
        }
    };
    
    const fetchRecommendations = async () => {
        try {
            const response = await fetch(`http://localhost:5000/api/recommend_courses/${courseId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            if (!response.ok) throw new Error('Failed to fetch recommendations');
            const data = await response.json();
            setRecommendations(data.recommendations || []);
        } catch (err) {
            console.error('Error fetching recommendations:', err);
        }
    };

    const handleCancel = () => {
        if (videoIndex < videoUrls.length - 1) {
            const nextIndex = videoIndex + 1;
            navigate('/view-course', {
                state: {
                    course,
                    courseId,
                    videoIndex: nextIndex,
                    videoUrls,
                    content: videoUrls[nextIndex].title,
                }
            });
        }
    };

    const completeCourse = async () => {
        try {
            const storedScores = JSON.parse(localStorage.getItem('quizScores')) || [];
            if (storedScores.length !== videoUrls.length) {
                alert('You must complete all final quizzes to finish the course.');
                return;
            }
    
            const totalScore = storedScores.reduce((acc, quiz) => acc + quiz.score, 0);
            const totalQuestions = storedScores.reduce((acc, quiz) => acc + quiz.total, 0);
            const percentage = Math.round((totalScore / totalQuestions) * 100);
    
            const response = await fetch(`http://localhost:5000/api/complete_course/${courseId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ scorePercentage: percentage }) // 🔹 send score
            });
    
            if (!response.ok) throw new Error('Failed to mark course as completed');
            const { message } = await response.json();
            alert(`${message}\nScore: ${percentage}%`);
            
            // Clear quizScores after completion
            localStorage.removeItem('quizScores');
    
            navigate('/userdashboard');
        } catch (error) {
            console.error('Error completing course:', error);
            alert('Failed to mark course as completed.');
        }
    };
    

    return (
        <div className="container py-5">
            <div className="row justify-content-center">
                <div className="col-lg-8 col-md-10">
                    <div className="card shadow-sm">
                        <div className="card-header bg-primary text-white text-center">
                            <h2>Final Assessment: {videoTitle}</h2>
                        </div>
                        <div className="card-body">
                            {loading && <p className="text-center">Loading Final MCQs...</p>}
                            {error && <div className="alert alert-danger">{error}</div>}
                            {!loading && finalMCQs.length > 0 && (
                                <form onSubmit={submitFinalAnswers}>
                                    {finalMCQs.map((mcq, index) => (
                                        <div key={index} className="mb-4">
                                            <h5>Q{index + 1}: {mcq.question}</h5>
                                            {mcq.options.map((option, optIndex) => (
                                                <div className="form-check" key={optIndex}>
                                                    <input
                                                        type="radio"
                                                        name={`question${index}`}
                                                        value={optIndex}
                                                        checked={selectedAnswers[index] === optIndex}
                                                        onChange={() => handleAnswerChange(index, optIndex)}
                                                        className="form-check-input"
                                                        id={`q${index}o${optIndex}`}
                                                    />
                                                    <label htmlFor={`q${index}o${optIndex}`} className="form-check-label">
                                                        {option}
                                                    </label>
                                                </div>
                                            ))}
                                        </div>
                                    ))}
                                    <button type="submit" className="btn btn-success w-100 mt-3">
                                        Submit Final Answers
                                    </button>
                                </form>
                            )}

                            {/* Show Recommendations if Passed */}
                            {showRecommendations && recommendations.length > 0 && (
                                <>
                                    <h4 className="mt-4">Recommended Courses:</h4>
                                    <div className="row">
                                        {recommendations.map((course) => (
                                            <div className="col-md-4" key={course.id}>
                                                <div className="card mb-3">
                                                    <img src={course.thumbnail} className="card-img-top" alt={course.title} />
                                                    <div className="card-body">
                                                        <h5 className="card-title">{course.title}</h5>
                                                        <p className="card-text">{course.description.slice(0, 100)}...</p>
                                                        <button
                                                            className="btn btn-outline-primary"
                                                            onClick={() =>
                                                                navigate('/view-course', {
                                                                    state: {
                                                                        courseId: course.id,
                                                                        course: {
                                                                            ...course,
                                                                            videos: course.videoUrls
                                                                        },
                                                                        videoIndex: 0,
                                                                        videoUrls: course.videoUrls || [],
                                                                        content: course.videoUrls?.[0]?.title || '',
                                                                        fromRecommendation: true
                                                                    }
                                                                })
                                                                
                                                            }
                                                        >
                                                            Start Course
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="text-center mt-3">
                                        <button className="btn btn-danger" onClick={handleCancel}>
                                            Cancel and Move to Next Course
                                        </button>
                                    </div>
                                </>
                            )}

                            {/* Final Score Display */}
                            {finalScore !== null && videoIndex === videoUrls.length - 1 &&  (
                                <div className="mt-4 text-center">
                                    <h4>Your Final Score: {finalScore}/{finalMCQs.length}</h4>
                                    <p>{finalScore >= Math.ceil(finalMCQs.length * 0.6)
                                        ? "Congratulations! You passed."
                                        : "Try again! You didn't pass."}</p>
                                    {finalScore >= Math.ceil(finalMCQs.length * 0.6) &&(
                                        <button
                                            type="button"
                                            className="btn btn-primary mt-3"
                                            onClick={completeCourse}
                                        >
                                            Course Completed - Get Your Certificate
                                        </button>
                                    )}

                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FinalAssessment;
