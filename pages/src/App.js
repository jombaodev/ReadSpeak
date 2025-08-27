// App.js
import React from "react";
import { Helmet } from "react-helmet";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  Navigate,
} from "react-router-dom";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MicrophoneIcon,
  ChartBarIcon,
  BookOpenIcon,
  CogIcon,
  TrendingUpIcon,
  EmojiHappyIcon,
} from "@heroicons/react/outline";
import Navbar from "./Navbar";
import Footer from "./footer";
import CardSection from "./CardSection";
import PronunciationAssessment from "./pronunciation-assessment";
import SignIn from "./sign-in";
import Dashboard from "./Dashboard";
import StorySelection from "./storySelection";
import TestSelection from "./testSelection";
import Sidebar from "./sidebar";
import ExamPage from "./ExamPage";
import LoginSuccessPage from "./login-success";
import CreatePhonemeAssessment from "./CreatePhonemeAssessment"; //Temporary
import GetAllAssessments from "./GetAllAssessments"; //Temporary
import PhonemeAssessment from "./PhonemeAssessment"; //Temporary
import ComprehensionSelection from "./ComprehensionSelection";
import api from "./api";
import "./index.css";
import TeacherDashboard from "./TeacherDashboard";
import StudentAssessmentHistory from "./StudentAssessmentHistory";
import PhonemeSubmissions from "./PhonemeSubmissions";
import ComprehensionSubmissions from "./ComprehensionSubmissions";
import ComprehensionSelectionTypes from "./ComprehensionSelectionTypes";
import PronunciationSelectionTypes from "./PronunciationSelectionTypes";
import AddStory from "./AddStory";
import AddTest from "./AddTest";
import Level from "./Level";
import Analytics from "./Analytics";
import ProtectedRoute from "./ProtectedRoute";
import { AuthProvider } from "./AuthContext";
import { useAuth } from "./AuthContext";
import Achievement from "./Collection";
import PracticeWords from "./PracticeWords";
import RouteTracker from "./RouteTracker"; // Import RouteTracker
import Shepherd from "shepherd.js";
import "shepherd.js/dist/css/shepherd.css"; // Import Shepherd's styles
import { createTour } from "./steps";
import StudentProfile from "./StudentProfile";
import PracticeWordsList from "./PracticeWordsList";

// ✅ Fetch user details
// const fetchUserDetails = async () => {
//   try {
//     const response = await api.get("/user/me", { withCredentials: true });
//     return response.data;
//   } catch (error) {
//     console.error("Error fetching user details:", error);
//     return null;
//   }
// };

// Home Component
const Home = () => {
  const navigate = useNavigate();
  const { token, student, error, setError } = useAuth(); // Access auth data
  const [studentProTests, setStudentProTests] = useState([]);
  const [studentCompTests, setStudentCompTests] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [comprehension, setComprehension] = useState([]);
  const [userId, setUserId] = useState(null);
  const [isFirstTime, setIsFirstTime] = useState(false);

  const [user, setUser] = useState(null); // ✅ Ensure `user` is defined first
  const [isTourStarted, setIsTourStarted] = useState(false);
  const isAuthenticated = !!user; // ✅ Safely check authentication

  // ✅ Fetch user details on mount
  // useEffect(() => {
  //   const checkAuth = async () => {
  //     const userData = await fetchUserDetails();
  //     setUser(userData);
  //   };
  //   checkAuth();
  // }, []);

  // ✅ Start tour only after login
  // useEffect(() => {
  //   if (user && !isTourStarted) {
  //     console.log("✅ User is authenticated, checking tour...");
  //     const tourShown = sessionStorage.getItem("tourShown");

  //     if (!tourShown) {
  //       console.log("🚀 Starting tour...");
  //       setTimeout(() => {
  //         const tour = createTour();
  //         tour.start();
  //         sessionStorage.setItem("tourShown", "true");
  //         setIsTourStarted(true);
  //       }, 1000);
  //     }
  //   }
  // }, [user, isTourStarted]);

  // const [tour, setTour] = useState(null); // ✅ Define state before using it

  // useEffect(() => {
  //   if (!tour) {
  //     const newTour = createTour(isAuthenticated, navigate); // ✅ Pass navigate
  //     setTour(newTour);
  //   }
  // }, [tour, navigate, isAuthenticated]);

  const startTour = () => {
    const tour = createTour(isAuthenticated, navigate); // ✅ Pass navigate
    tour.start();
  };

  useEffect(() => {
    const handleScroll = () => {
      const sections = document.querySelectorAll("section");
      const triggerBottom = (window.innerHeight / 5) * 4;

      sections.forEach((section) => {
        const sectionTop = section.getBoundingClientRect().top;

        if (sectionTop < triggerBottom) {
          section.classList.add("fade-in");
        } else {
          section.classList.remove("fade-in");
        }
      });
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleCardClick = (title) => {
    navigate("/pronunciation-assessment", { state: { title } });
  };

  const handleCardClickComprehension = (title) => {
    navigate("/ExamPage", {
      state: {
        title: title.assessment_title,
        id: title.comp_assessment_id,
      },
    });
  };

  useEffect(() => {
    api
      .get("/assessments/")
      .then((response) => {
        setAssessments(response.data);
      })
      .catch((err) => {
        setError(err.response ? err.response.data.detail : "An error occurred");
      });
  }, []);

  useEffect(() => {
    api
      .get("/assessments/comprehension/")
      .then((response) => {
        setComprehension(response.data);
      })
      .catch((err) => {
        setError(err.response ? err.response.data.detail : "An error occurred");
      });
  }, []);

  useEffect(() => {
    if (student && student.role === "Student") {
      const getStudentAssessment = async () => {
        try {
          const proResponse = await api.get(
            `/assessments/pronunciation/type/${student.level}`
          );
          setStudentProTests(proResponse.data);

          const compResponse = await api.get(
            `/assessments/comprehension/type/${student.level}`
          );
          setStudentCompTests(compResponse.data);
        } catch (err) {
          setError(
            err.response ? err.response.data.detail : "An error occurred"
          );
        }
      };
      getStudentAssessment();
    }
  }, [student]);



  return (
    <div className="bg-[#0855C1] flex flex-col scroll-smooth">
      <Helmet>
        <meta charSet="utf-8" />
        <title>ReadSpeak</title>
        <link rel="canonical" href="http://mysite.com/example" />{" "}
        {/* change url if its ready to host */}
        <meta name="description" content="ReadSpeak" />
      </Helmet>

      

      <Navbar className="relative z-100" />
      <section className="relative z-0 min-h-screen flex flex-col items-center justify-center px-4 py-8 mb-12 text-center fade-in">
        {/* Left swirl arrow */}
        <div className="absolute top-1/4 left-4 md:left-12 lg:left-20 transform -translate-y-1/2">
          <img
            src="/swirl-arrow.svg"
            alt="Swirl Arrow Left"
            className="h-30 w-30 md:h-20 md:w-20 opacity-90"
            style={{ fill: "#FFA53B" }}
          />
        </div>

        {/* Right swirl arrow */}
        <div className="absolute top-1/4 right-4 md:right-12 lg:right-20 transform -translate-y-1/2">
          <img
            src="/swirl-arrow.svg"
            alt="Swirl Arrow Right"
            className="h-30 w-30 md:h-20 md:w-20 opacity-90 rotate-180"
            style={{ fill: "#FFA53B" }}
          />
        </div>

        {/* Other decorative icons */}
        <div className="absolute top-8 left-16 md:left-24 lg:left-32">
          <img
            src="/star-line.svg"
            alt="Star Icon"
            className="h-10 w-10 md:h-12 md:w-12 opacity-90"
            style={{ fill: "#FFA53B" }}
          />
        </div>

        <div className="absolute bottom-10 right-8 md:right-20 lg:right-24">
          <img
            src="/star-line.svg"
            alt="Circle Icon"
            className="h-10 w-10 md:h-12 md:w-12 opacity-90"
            style={{ fill: "#FFA53B" }}
          />
        </div>

        <div className="absolute top-2/3 left-10 md:left-16 lg:left-24">
          <img
            src="/star-filled.svg"
            alt="Dot Icon"
            className="h-8 w-8 md:h-10 md:w-10 opacity-90"
            style={{ fill: "#FFA53B" }}
          />
        </div>

        <div className="absolute top-2/4 right-50 md:right-40 lg:right-10">
          <img
            src="/star-filled.svg"
            alt="Dot Icon"
            className="h-8 w-8 md:h-10 md:w-10 opacity-90"
            style={{ fill: "#FFA53B" }}
          />
        </div>

        <div className="absolute top-12 right-10 md:right-24 lg:right-45">
          <img
            src="/circle.svg"
            alt="Circle Icon"
            className="h-10 w-10 md:h-12 md:w-12 opacity-90"
            style={{ fill: "#FFA53B" }}
          />
        </div>

        <div className="absolute top-50 left-20 md:left-20 lg:left-45">
          <img
            src="/circle.svg"
            alt="Circle Icon"
            className="h-10 w-10 md:h-12 md:w-12 opacity-90"
            style={{ fill: "#FFA53B" }}
          />
        </div>

        {/* Adding Characters */}
        <div className="absolute bottom-24 left-8 md:left-20 lg:left-32 -z-10">
          <img
            src="/femaleAdventurer/character_femaleAdventurer_cheer0.png"
            alt="Female Character"
            className="h-30 w-30 md:h-30 md:w-30 opacity-100"
          />
        </div>

        <div className="absolute bottom-0 right-16 md:right-24 lg:right-32 -z-10">
          <img
            src="/robotCharacter/character_robot_fallDown.png"
            alt="Coco Character"
            className="h-30 w-30 md:h-30 md:w-30 opacity-90"
          />
        </div>

        <div className="absolute top-0 right-0 md:right-16 lg:right-24">
          <img
            src="/maleAdventurer/character_maleAdventurer_duck.png"
            alt="Male Character"
            className="h-30 w-30 md:h-30 md:w-30 opacity-100"
          />
        </div>

        {/* Main content */}
        <div className="max-w-2xl mx-auto -mt-60 md:-mt-40 lg:-mt-20 relative">
          <span className="text-xs md:text-sm text-gray-100 font-medium mb-4 block">
            READSPEAK
          </span>
          <h1 className="text-4xl md:text-7xl font-bold mb-6 text-gray-100">
            Enhance Your{" "}
            <span style={{ color: "#FFA53B" }}>Reading Skills</span> with
            Confidence.
          </h1>
          <p className="text-lg text-gray-100 mb-8">
            Unlock the power of speech recognition to improve your pronunciation
            and comprehension.
          </p>

          {/* Show button only if a student is logged in */}
          {student && student.role === "student" && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/Level" state={{ student: student }}>
                <button
                  className="story-list-btn text-gray-100 py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 transition duration-300"
                  style={{ backgroundColor: "#FFA53B", width: "300px" }}
                >
                  Start your Reading Adventure
                </button>
              </Link>
              <button
                className="text-gray-100 py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 transition duration-300"
                style={{ backgroundColor: "#7B36CE", width: "300px" }}
                onClick={startTour}
              >
                Start Tour
              </button>
            </div>
          )}
        </div>
      </section>

      {/* What we do Section */}
      <section className="min-h-screen relative z-0 flex flex-col items-center justify-center px-4 py-8 mb-12 text-center fade-in">
        {/* Adding Characters */}
        <div className="absolute top-20 left-8 md:left-16 lg:left-24 -z-10">
          <img
            src="/femaleCharacter/character_femalePerson_idle.png"
            alt="Padlock Character"
            className="h-30 w-30 md:h-30 md:w-30 lg:h-30 lg:w-30 opacity-90"
          />
        </div>

        <div className="absolute bottom-16 left-8 md:left-16 lg:left-24 -z-10">
          <img
            src="/maleCharacter/character_malePerson_hold.png"
            alt="Male Character"
            className="h-30 w-30 md:h-30 md:w-30 lg:h-38 lg:w-38 opacity-90"
          />
        </div>

        {/* One character on the right */}
        <div className="absolute top-1/4 right-8 md:right-16 lg:right-24 -z-10">
          <img
            src="/zombieCharacter/character_zombie_hang.png"
            alt="Zombie Character"
            className="h-30 w-30 md:h-30 md:w-30 lg:h-38 lg:w-38 opacity-90"
          />
        </div>

        <div className="max-w-2xl mx-auto">
          <h2 className="text-4xl md:text-7xl font-bold mb-6 text-gray-100">
            Our Objective
          </h2>
          <p className="text-lg text-gray-100 mb-8">
            We use speech recognition technology, specifically designed to
            assess pronunciation and fluency, leveraging the advanced{" "}
            <span style={{ color: "#FFA53B", fontWeight: "bolder" }}>
              Wav2Vec2
            </span>{" "}
            model. <br />
            <br />
            Our goal is to make practicing and improving speaking skills
            accessible without the need for intensive one-on-one instruction.
            Our technology, powered by Wav2Vec2, delivers immediate, precise
            feedback on mistakes, motivating and engaging learners to listen,
            identify errors, and try again.
          </p>
        </div>
      </section>

      {/* Features of ReadSpeak Section */}
      <section className="min-h-screen p-8 w-full mx-auto my-8 px-12 md:px-12 text-center fade-in">
        <h4 className="px-12 text-6xl font-bold mb-6 text-gray-100 text-left">
          Features
        </h4>
        <p className="px-12 text-gray-100 text-lg mb-12 text-left">
          Explore the unique features that make{" "}
          <span style={{ color: "#FFA53B", fontWeight: "bold" }}>
            ReadSpeak
          </span>{" "}
          an effective tool for young readers.
        </p>
        <div className="px-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Feature 1 */}
          <div className="flex flex-col text-left p-8 rounded-lg">
            <MicrophoneIcon className="text-[#FFA53B] h-12 w-12 mb-4" />
            <h3 className="text-xl font-semibold mb-2 text-gray-100">
              Voice Recording & Story Adventures
            </h3>
            <p className="text-gray-100">
              Dive into a world of stories with our voice recording feature,
              letting students read along and receive pronunciation feedback.
            </p>
          </div>
          {/* Feature 2 */}
          <div className="flex flex-col text-left p-8 rounded-lg">
            <ChartBarIcon className="text-[#FFA53B] h-12 w-12 mb-4" />
            <h3 className="text-xl font-semibold mb-2 text-gray-100">
              Reading Stats & Insights
            </h3>
            <p className="text-gray-100">
              Track each student's progress with personalized reading reports,
              showcasing colorful stats for effective monitoring.
            </p>
          </div>
          {/* Feature 3 */}
          <div className="flex flex-col text-left p-8 rounded-lg">
            <BookOpenIcon className="text-[#FFA53B] h-12 w-12 mb-4" />
            <h3 className="text-xl font-semibold mb-2 text-gray-100">
              Comprehension Quizzes
            </h3>
            <p className="text-gray-100">
              Reinforce understanding with fun quizzes at the end of each story,
              enhancing comprehension skills effectively.
            </p>
          </div>
          {/* New Feature 4 */}
          <div className="flex flex-col text-left p-8 rounded-lg">
            <CogIcon className="text-[#FFA53B] h-12 w-12 mb-4" />
            <h3 className="text-xl font-semibold mb-2 text-gray-100">
              Teacher Dashboard
            </h3>
            <p className="text-gray-100">
              Manage content easily with our teacher dashboard, which acts as an
              admin panel for organizing and overseeing all resources.
            </p>
          </div>
          {/* New Feature 5 */}
          <div className="flex flex-col text-left p-8 rounded-lg">
            <TrendingUpIcon className="text-[#FFA53B] h-12 w-12 mb-4" />
            <h3 className="text-xl font-semibold mb-2 text-gray-100">
              Leveling System
            </h3>
            <p className="text-gray-100">
              Reward readers with a leveling system that boosts their motivation
              and tracks their progress as they improve their reading skills.
            </p>
          </div>
          {/* New Feature 6 */}
          <div className="flex flex-col text-left p-8 rounded-lg">
            <EmojiHappyIcon className="text-[#FFA53B] h-12 w-12 mb-4" />
            <h3 className="text-xl font-semibold mb-2 text-gray-100">
              Engaging Experiences
            </h3>
            <p className="text-gray-100">
              Make learning fun and engaging for kids with interactive and
              captivating activities that promote a love for reading.
            </p>
          </div>
        </div>
      </section>

      {/* Popular Stories Section */}
      {student && student.role === "student" && (
        <section className="p-8 rounded-lg w-full mx-auto my-8 px-12 md:px-12 fade-in">
          <div className="flex justify-between items-center mb-4 px-12">
            <h2 className="text-6xl font-bold mb-6 text-gray-100 text-left">
              Test your Pronunciation
            </h2>
            <Link
              to="/PronunciationSelectionTypes"
              key={student.level}
              value={student.level}
              state={student.level}
              className="text-gray-100 font-medium underline"
            >
              See All
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-12">
            {" "}
            {/* Changed to 2 columns for larger screens */}
            {studentProTests.map((assessment) => (
              <Link
                to="/pronunciation-assessment"
                key={assessment.assessment_id}
                value={assessment.assessment_id}
                state={{
                  title: assessment.assessment_title,
                  id: assessment.assessment_id,
                }} // Pass story title as state
                className="block"
                onClick={() => handleCardClick(assessment)} // Call handleCardClick
              >
                <div className="bg-[#FFA53B] rounded-lg p-8 shadow-lg hover:shadow-xl transition-shadow cursor-pointer hover:bg-[#7B36CE]">
                  {" "}
                  {/* Increased padding */}
                  <h5 className="text-2xl font-bold text-white text-left">
                    {assessment.assessment_title}
                  </h5>{" "}
                  {/* Increased text size */}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Comprehension Assessment Section */}
      {student && student.role === "student" && (
        <section className="p-8 rounded-lg w-full mx-auto my-8 px-12 md:px-12 fade-in">
          <div className="flex justify-between items-center mb-4 px-12">
            <h2 className="text-6xl font-bold mb-6 text-gray-100 text-left">
              Test your Comprehension
            </h2>
            <Link
              to="/ComprehensionSelectionTypes"
              key={student.level}
              value={student.level}
              state={student.level}
              className="text-gray-100 font-medium underline"
            >
              See All
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-12">
            {" "}
            {/* Changed to 2 columns for larger screens */}
            {studentCompTests.map((comprehension) => (
              <Link
                to="/ExamPage"
                key={comprehension.comp_assessment_id}
                value={comprehension.comp_assessment_id}
                state={{
                  title: comprehension.assessment_title,
                  id: comprehension.comp_assessment_id,
                }} // Pass story title as state
                className="block"
                onClick={() => handleCardClickComprehension(comprehension)} // Call handleCardClick
              >
                <div className="bg-[#FFA53B] rounded-lg p-8 shadow-lg hover:shadow-xl transition-shadow cursor-pointer hover:bg-[#7B36CE]">
                  {" "}
                  {/* Increased padding */}
                  <h5 className="text-2xl font-bold text-white text-left">
                    {comprehension.assessment_title}
                  </h5>{" "}
                  {/* Increased text size */}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Card Section */}
      {/* <CardSection /> */}
      <Footer />
    </div>
  );
};

function App() {
  const lastRoute = localStorage.getItem("lastRoute") || "/";

  return (
    <Router>
      <AuthProvider>
        <RouteTracker />
        <div className="min-h-screen bg-gray-100 flex flex-col">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/app" element={<Home />} />
            <Route path="/sign-in" element={<SignIn />} />
            <Route path="/login-success" element={<LoginSuccessPage />} />
            <Route path="/Achievement" element={<Achievement />} />

            <Route
              path="/TeacherDashboard"
              element={
                <ProtectedRoute roles={["Teacher"]}>
                  <TeacherDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/CreatePhonemeAssessment"
              element={
                <ProtectedRoute roles={["Teacher"]}>
                  <CreatePhonemeAssessment />
                </ProtectedRoute>
              }
            />
            <Route path="/GetAllAssessments" element={<GetAllAssessments />} />
            <Route path="/PhonemeAssessment" element={<PhonemeAssessment />} />

            <Route
              path="/Dashboard"
              element={
                <ProtectedRoute roles={["Teacher"]}>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pronunciation-assessment"
              element={
                <ProtectedRoute roles={["student"]}>
                  <PronunciationAssessment />
                </ProtectedRoute>
              }
            />
            <Route path="/storySelection" element={<StorySelection />} />
            <Route
              path="/ComprehensionSelection"
              element={<ComprehensionSelection />}
            />
            <Route path="/testSelection" element={<TestSelection />} />

            <Route
              path="/AddStory"
              element={
                <ProtectedRoute roles={["Teacher"]}>
                  <AddStory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/AddTest"
              element={
                <ProtectedRoute roles={["Teacher"]}>
                  <AddTest />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ExamPage"
              element={
                <ProtectedRoute roles={["student"]}>
                  <ExamPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/StudentAssessmentHistory"
              element={
                <ProtectedRoute roles={["Teacher"]}>
                  <StudentAssessmentHistory />
                </ProtectedRoute>
              }
            />
            <Route
              path="/StudentProfile"
              element={
                <ProtectedRoute roles={["student"]}>
                  <StudentProfile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/PhonemeSubmissions"
              element={<PhonemeSubmissions />}
            />
            <Route
              path="/ComprehensionSubmissions"
              element={<ComprehensionSubmissions />}
            />
            <Route
              path="/ComprehensionSelectionTypes"
              element={<ComprehensionSelectionTypes />}
            />
            <Route
              path="/PronunciationSelectionTypes"
              element={<PronunciationSelectionTypes />}
            />
            <Route
              path="/PracticeWords"
              element={
                <ProtectedRoute roles={["student"]}>
                  <PracticeWords />
                </ProtectedRoute>
              }
            />
            <Route
              path="/PracticeWordsList"
              element={
                <ProtectedRoute roles={["Teacher"]}>
                  <PracticeWordsList />
                </ProtectedRoute>
              }
            />

            <Route
              path="/Level"
              element={
                <ProtectedRoute roles={["student"]}>
                  <Level />
                </ProtectedRoute>
              }
            />
            

            {/* 🚀 Move the wildcard route here at the end */}
            <Route path="*" element={<Navigate to={lastRoute} replace />} />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
