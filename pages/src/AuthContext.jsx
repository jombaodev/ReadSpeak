import React, {
  createContext,
  useState,
  useEffect,
  useContext,
  useLayoutEffect,
} from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "./api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [student, setStudent] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    localStorage.setItem("token", token);
  }, [token]);

  const verifyToken = async () => {
    if (token) {
      // console.log("Verifying Token:", token);
      try {
        const response = await api.get(`/user/verify-token/${token}`);
        // console.log("Verify Token Response:", response);
        const data = await response.data;
        // console.log("Verify Token Response Data:", data);

        if (data && data.message === "Token is valid") {
          // Check for the success message
          // Token verification successful
          const studentId = localStorage.getItem("id");
          if (studentId) {
            try {
              const studentResponse = await api.get(`/user/me/${studentId}`);
              setStudent(studentResponse.data);
            } catch (studentError) {
              // console.error("Error fetching student data:", studentError);
              setError(
                studentError.response
                  ? studentError.response.data.detail
                  : "An error occurred fetching student data"
              );
            }
          }
          return; // No need to throw an error
        } else {
          throw new Error("Token Verification Failed");
        }
      } catch (error) {
        // console.error("Token Verification Error:", error);
        localStorage.removeItem("token");
        localStorage.removeItem("id");
        localStorage.removeItem("role");
        setToken(null);
        if (location.pathname !== "/sign-in") {
          navigate("/");
        }
      }
    } else {
      if (location.pathname !== "/sign-in") {
        navigate("/");
      }
    }
  };

  useLayoutEffect(() => {
    verifyToken();
  }, [token, navigate, location.pathname]);

  // useEffect(() => {
  //   const getStudent = async () => {
  //     if (localStorage.getItem("id") && token) {
  //       try {
  //         const response = await api.get(
  //           `/user/me/${localStorage.getItem("id")}`
  //         );
  //         setStudent(response.data);
  //       } catch (error) {
  //         setError(
  //           error.response ? error.response.data.detail : "An error occurred"
  //         );
  //       }
  //     }
  //   };
  //   getStudent();
  // }, [token]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("id");
    localStorage.removeItem("role");
    setToken(null);
    setStudent(null);
    navigate("/");
  };

  const value = {
    token,
    setToken,
    student,
    setStudent,
    error,
    setError,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
