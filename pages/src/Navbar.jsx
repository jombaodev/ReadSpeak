import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "./api";
import { useAuth } from "./AuthContext";
import { Eye, EyeOff } from "lucide-react";

const Navbar = () => {
  const navigate = useNavigate();
  const { token, student, logout } = useAuth();
  const [logoutMessage, setLogoutMessage] = useState("");
  const [studentP, setStudentP] = useState(null);
  const [students, setStudents] = useState([]);
  const [error, setErrorMessage] = useState(null);

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);

  useEffect(() => {
    const links = document.querySelectorAll("nav a");

    links.forEach((link) => {
      if (link.getAttribute("href").startsWith("#")) {
        link.addEventListener("click", linkClickHandler);
      }
    });

    return () => {
      links.forEach((link) => {
        if (link.getAttribute("href").startsWith("#")) {
          link.removeEventListener("click", linkClickHandler);
        }
      });
    };
  }, []);

  const linkClickHandler = (e) => {
    e.preventDefault();
    const targetId = e.currentTarget.getAttribute("href");
    const targetSection = document.querySelector(targetId);

    if (targetSection) {
      targetSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleLogout = () => {
    logout();
    setLogoutMessage("Logout successful!");

    setTimeout(() => {
      setLogoutMessage("");
      navigate("/");
    }, 3000);
  };

  const refreshStudents = () => {
    if (!student || !student.section_id) return;

    api
      .get(`/user/students/${student.section_id}`)
      .then((response) => {
        if (response.data && response.data.length > 0) {
          setStudents(response.data);
          const foundStudent = response.data.find(
            (s) => s.student_id === student.user_id
          );
          if (foundStudent) {
            setStudentP(foundStudent);
          }
        } else {
          setStudents([]);
          setErrorMessage("No students found for the selected section.");
        }
      })
      .catch((error) => {
        setErrorMessage(
          error.response ? error.response.data.detail : "An error occurred"
        );
      });
  };

  useEffect(() => {
    if (student && student.section_id) {
      refreshStudents();
    }
  }, [student]);

  const viewStudentAssessment = () => {
    navigate("/StudentProfile", {
      state: {
        student: studentP,
      },
    });
  };

  const handlePasswordChange = async () => {
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,16}$/;

    if (!passwordRegex.test(newPassword)) {
      setPasswordError("Invalid password format.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
      return;
    }

    try {
      console.log("Submitted new password:", newPassword);
      console.log("Password length:", newPassword.length);
      const response = await api.put(
        `/user/password/change/${student.user_id}`,
        {
          userId: student.user_id,
          password: newPassword,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      setShowPasswordModal(false);
      setNewPassword("");
      setConfirmPassword("");
      setPasswordError("");
      alert("Password changed successfully!");
    } catch (error) {
      const detail = error.response?.data?.detail;

      if (Array.isArray(detail)) {
        // Assume array of validation errors
        const messages = detail.map((err) => err.msg).join(" | ");
        setPasswordError(messages);
      } else if (typeof detail === "string") {
        // Direct message string
        setPasswordError(detail);
      } else {
        setPasswordError("An error occurred. Try again.");
      }
    }
  };

  return (
    <>
      <nav className="p-4 mt-4 text-black h-16 flex items-center text-base md:text-lg px-12">
        <div className="container mx-auto flex justify-between items-center px-12">
          <Link to="/app" className="flex items-center hover:text-gray-300">
            <img
              src="/logo-white.png"
              alt="Logo"
              className="h-10 w-auto md:h-12 mr-2 object-contain"
            />
          </Link>
          <ul className="flex space-x-4 md:space-x-12 font-bold items-center">
            {student && student.role === "Teacher" && (
              <li>
                <Link
                  to="/TeacherDashboard"
                  className="text-gray-100 hover:text-[#FFA53B] px-4 py-2 flex items-center"
                >
                  Teacher Dashboard
                </Link>
              </li>
            )}
            {student && student.role === "student" && (
              <>
                <li>
                  <button
                    onClick={() => viewStudentAssessment()}
                    className="text-gray-100 hover:text-[#4BA3FF] px-4 py-2 flex items-center student-profile-btn"
                  >
                    Student Profile
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setShowPasswordModal(true)}
                    className="text-gray-100 hover:text-[#4BA3FF] px-4 py-2 flex items-center student-profile-btn"
                  >
                    Change Password
                  </button>
                </li>
              </>
            )}
            <li>
              {!token ? (
                <Link to="/sign-in">
                  <button className="text-gray-100 hover:text-[#FFA53B] px-4 py-2 flex items-center">
                    Login
                  </button>
                </Link>
              ) : (
                <button
                  onClick={handleLogout}
                  className="text-gray-100 hover:text-[#FFA53B] px-4 py-2 flex items-center"
                >
                  Logout
                </button>
              )}
            </li>
          </ul>
        </div>
      </nav>

      {logoutMessage && (
        <div className="fixed top-5 right-5 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg">
          {logoutMessage}
        </div>
      )}

      {showPasswordModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-sm">
            <h2 className="text-xl font-semibold mb-4">Change Password</h2>
            <p className="text-sm text-gray-700 mb-3">
              Password must be 8–16 characters long, with at least one uppercase
              letter, one lowercase letter, one number, and one special
              character.
            </p>

            <div className="mb-3 relative">
              <label className="block text-sm font-medium mb-1">
                New Password
              </label>
              <input
                type={passwordVisible ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
               <button
                type="button"
                onClick={() => setPasswordVisible(!passwordVisible)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600"
              >
                {/* {passwordVisible ? <EyeOff size={18} /> : <Eye size={18} />} */}
              </button> 
            </div>

            <div className="mb-3 relative">
              <label className="block text-sm font-medium mb-1">
                Confirm New Password
              </label>
              <input
                type={confirmVisible ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
               <button
                type="button"
                onClick={() => setConfirmVisible(!confirmVisible)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600"
              >
                {/* {confirmVisible ? <EyeOff size={18} /> : <Eye size={18} />} */}
              </button> 
            </div>

            {passwordError && (
              <p className="text-red-500 text-sm mb-2">{passwordError}</p>
            )}

            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowPasswordModal(false)}
                className="bg-gray-300 text-gray-800 px-4 py-2 rounded"
              >
                Cancel
              </button>
              <button
                onClick={handlePasswordChange}
                className="bg-blue-600 text-white px-4 py-2 rounded"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;

