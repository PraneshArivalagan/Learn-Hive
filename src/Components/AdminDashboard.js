import React from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faTachometerAlt,
    faPlusCircle,
    faUsers,
    faChartLine,
    faCog,
    faHome,
    faSignOutAlt,
    faUser,
    faEye,
    faBook,
    faGrinBeam
} from "@fortawesome/free-solid-svg-icons";
// Adjust path if needed

const AdminDashboard = () => {
    const navigate = useNavigate();

    const handleLogout = (e) => {
        e.preventDefault();
        // Clear session/authentication logic here
        navigate("/adminlogin");
    };

    return (
        <div className="container-fluid d-flex flex-column min-vh-100">
            <div className="row flex-grow-1">
                {/* Sidebar */}
                <div className="col-md-3 col-lg-2 bg-primary text-white p-0">
                    <div className="position-sticky pt-3">
                        <div className="text-center py-4">
                            <h4 className="fw-bold text-white">
                                <FontAwesomeIcon icon={faBook} /> EduAdmin
                            </h4>
                        </div>
                        <ul className="nav flex-column px-3">
                            <li className="nav-item">
                                <a className="nav-link active text-white" href="#">
                                    <FontAwesomeIcon icon={faTachometerAlt} /> Dashboard
                                </a>
                            </li>
                            <li className="nav-item">
                                <a className="nav-link text-white" href="#">
                                    <FontAwesomeIcon icon={faPlusCircle} /> Create Course
                                </a>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link text-white" to="/admin/viewcourses">
                                    <FontAwesomeIcon icon={faEye} /> View Courses
                                </Link>
                            </li>

                            <li className="nav-item">
                                <a className="nav-link text-white" href="#">
                                    <FontAwesomeIcon icon={faUsers} /> Students
                                </a>
                            </li>
                            <li className="nav-item">
                                <a className="nav-link text-white" href="#">
                                    <FontAwesomeIcon icon={faChartLine} /> Analytics
                                </a>
                            </li>
                            <li className="nav-item">
                                <a className="nav-link text-white" href="#">
                                    <FontAwesomeIcon icon={faCog} /> Settings
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Main Content */}
                <main className="col-md-9 ms-sm-auto col-lg-10 px-md-4 py-4">
                    {/* Top Navigation */}
                    <nav className="navbar navbar-expand-md navbar-light bg-white rounded-3 mb-4">
                        <div className="container-fluid">
                            <button
                                className="navbar-toggler"
                                type="button"
                                data-bs-toggle="collapse"
                                data-bs-target="#navbarNav"
                            >
                                <span className="navbar-toggler-icon"></span>
                            </button>
                            <div className="collapse navbar-collapse" id="navbarNav">
                                <ul className="navbar-nav me-auto">
                                    <li className="nav-item">
                                        <span className="nav-link text-dark fw-bold">
                                            <FontAwesomeIcon icon={faHome} /> Dashboard
                                        </span>
                                    </li>
                                </ul>
                                <div className="d-flex align-items-center">
                                    <div className="dropdown">
                                        <a
                                            href="#"
                                            className="d-flex align-items-center text-decoration-none dropdown-toggle"
                                            id="dropdownUser"
                                            data-bs-toggle="dropdown"
                                        >
                                            <img
                                                src="https://via.placeholder.com/150"
                                                alt="Admin"
                                                className="rounded-circle me-2"
                                                width="40"
                                                height="40"
                                            />
                                            <span className="d-none d-sm-inline">Admin</span>
                                        </a>
                                        <ul className="dropdown-menu dropdown-menu-end">
                                            <li>
                                                <a className="dropdown-item" href="#">
                                                    <FontAwesomeIcon icon={faUser} /> Profile
                                                </a>
                                            </li>
                                            <li>
                                                <a className="dropdown-item" href="#">
                                                    <FontAwesomeIcon icon={faCog} /> Settings
                                                </a>
                                            </li>
                                            <li>
                                                <a
                                                    className="dropdown-item text-danger"
                                                    href="#"
                                                    onClick={handleLogout}
                                                >
                                                    <FontAwesomeIcon icon={faSignOutAlt} /> Logout
                                                </a>
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </nav>

                    {/* Welcome Card */}
                    <div className="row mb-4">
                        <div className="col-12">
                            <div className="card bg-primary text-white">
                                <div className="card-body">
                                    <div className="row align-items-center">
                                        <div className="col-md-8">
                                            <h4 className="card-title fw-bold">
                                                <FontAwesomeIcon icon={faGrinBeam} /> Welcome back, Admin!
                                            </h4>
                                            <p className="card-text">
                                                Here's what's happening with your courses today.
                                            </p>
                                            <Link to="/createcourse" className="btn btn-light">
                                                <FontAwesomeIcon icon={faPlusCircle} /> Create New Course
                                            </Link>
                                        </div>
                                        <div className="col-md-4 d-none d-md-block">
                                            <img
                                                src="https://via.placeholder.com/400x200"
                                                className="img-fluid"
                                                alt="Welcome"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div className="row mb-4">
                        <div className="col-xl-3 col-md-6 mb-4">
                            <div className="card border-left-primary h-100">
                                <div className="card-body">
                                    <div className="row align-items-center">
                                        <div className="col mr-2">
                                            <div className="text-xs font-weight-bold text-primary text-uppercase mb-1">
                                                Total Courses
                                            </div>
                                            <div className="h5 mb-0 font-weight-bold text-gray-800">50</div>
                                        </div>
                                        <div className="col-auto">
                                            <FontAwesomeIcon icon={faBook} size="2x" className="text-gray-300" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-xl-3 col-md-6 mb-4">
                            <div className="card border-left-success h-100">
                                <div className="card-body">
                                    <div className="row align-items-center">
                                        <div className="col mr-2">
                                            <div className="text-xs font-weight-bold text-success text-uppercase mb-1">
                                                Total Views
                                            </div>
                                            <div className="h5 mb-0 font-weight-bold text-gray-800">1200</div>
                                        </div>
                                        <div className="col-auto">
                                            <FontAwesomeIcon icon={faEye} size="2x" className="text-gray-300" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>


                    {/* Footer */}
                    <footer className="mt-auto text-center text-muted py-3">
                        <p className="small">
                            &copy; {new Date().getFullYear()} EduAdmin Dashboard. All rights reserved.
                        </p>
                    </footer>
                </main>
            </div>
        </div>
    );
};

export default AdminDashboard;
