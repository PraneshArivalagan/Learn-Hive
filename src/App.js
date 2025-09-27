import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Home from "./Components/Home";
import Register from "./Components/Register";
import Login from "./Components/Login";
import AdminLogin from "./Components/AdminLogin";
import UserDashboard from "./Components/UserDashboard";
import AdminDashboard from "./Components/AdminDashboard";
import CreateCourseForm from "./Components/CreateCourseForm";
import AdminViewCourses from "./Components/AdminViewCourses";
import ViewCourse from "./Components/ViewCourse";
import FinalAssessment from "./Components/FinalAssessment";
import EditCourseForm from "./Components/EditCourseForm";


const App = () => (
  <Router>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/adminlogin" element={<AdminLogin />} />
      <Route path="/userdashboard" element={<UserDashboard />} />
      <Route path="/admindashboard" element={<AdminDashboard />} />
      <Route path="/createcourse" element={<CreateCourseForm />} />
      <Route path="/view-course" element={<ViewCourse />} />
      <Route path="/courses/edit/:courseId" element={<EditCourseForm />} />
      <Route path="/admin/viewcourses" element={<AdminViewCourses />} />
      <Route path="/final-assessment" element={<FinalAssessment />} />

    </Routes>
  </Router>
);

export default App;
