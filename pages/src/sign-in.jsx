import { useNavigate } from "react-router-dom";
import React, { useState } from "react";
import api from "./api";
import { jwtDecode } from "jwt-decode";
import "./App.css";
import { useAuth } from "./AuthContext";
import { Eye, EyeOff } from "lucide-react";

function SignIn() {
  const navigate = useNavigate();
  const [isRegistering, setIsRegistering] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false); // State to toggle Forgot Password form
  const [inputValue, setInputValue] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { setToken, setStudent } = useAuth();

  const validateForm = () => {
    if (!email || !password) {
      setError("Email and password are required");
      return false;
    }
    setError("");
    return true;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validateForm()) return;
    setLoading(true);

    const formDetails = new URLSearchParams();
    formDetails.append("username", email);
    formDetails.append("password", password);

    try {

      const response = await api.post("user/login/", formDetails, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });

      setLoading(false);

      if (response.status === 200) {
        const data = await response.data;
        setToken(data.access_token);
        console.log("token is set", data.access_token);
        localStorage.setItem("id", data.user_id);
        localStorage.setItem("role", data.role);
        const atoken = localStorage.getItem("token");
        //const decoded = jwtDecode(atoken);
        // console.log(atoken);
        // console.log("You are logged in");
        // console.log("Logged-in user:", decoded);
        navigate("/");
        // console.log("Form Details:", Object.fromEntries(formDetails.entries()));
      } //else {
      //   // console.log("Form Details:", Object.fromEntries(formDetails.entries()));
      //   const errorData = await response.json();

      //   // Handle different error formats
      //   const errorMessage = Array.isArray(errorData.detail)
      //     ? errorData.detail.map((err) => err.msg).join(", ") // Join messages if it's an array
      //     : typeof errorData.detail === "string"
      //     ? errorData.detail
      //     : "Authentication failed!";
      //   setError(errorMessage);
      // }
    } catch (error) {
      setLoading(false);
      setError("Username or Password is incorrect. Please Try again");
      console.log("Form Details:", Object.fromEntries(formDetails.entries()));
      console.error("Fetch error:", error);
    }
  };

  //register form data
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: "",
  });

  const [lastName, setLastName] = useState("");

  const inputChange = (e) => {
    setInputValue(e.target.value);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmitRegister = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    setLoading(true);
    const username = `${formData.firstName.trim()} ${formData.lastName.trim()}`;
    try {
      const response = await api.post("/user/register/", {
        username,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      });
      alert(response.data.message);
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        role: "",
      });
      setLastName("");
    } catch (error) {
      if (error.response) {
        alert(
          error.response.data.detail || "Error registering. Please try again."
        );
      } else if (error.request) {
        alert("No response from server. Please check your server.");
      } else {
        alert("Error:", error.message);
      }
      console.error("There was an error!", error);
    }
    setLoading(false);
    toggleForm();
  };

  // Toggle between Sign In and Registration forms
  const toggleForm = () => {
    setInputValue("");
    setIsRegistering(!isRegistering);
    setIsForgotPassword(false); // Reset Forgot Password state
  };

  // const checkToggle()

  // Toggle to Forgot Password form
  const handleForgotPasswordClick = () => {
    setIsForgotPassword(true);
    setIsRegistering(false); // Reset Registration state
  };

  const [isPasswordVisible, setPasswordVisible] = useState(false); // Track visibility

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setPasswordVisible(!isPasswordVisible);
  };
  return (
    <div
      id="sign-in"
      className="min-h-screen bg-[#0855C1] flex flex-col justify-center "
    >
      <div className="flex justify-center items-center h-full w-full">
        <div className="flex-1 max-w-md">
          <div className="sm:mx-auto sm:w-full sm:max-w-sm">
            <a href="./">
              <img
                className="mx-auto h-10 w-auto"
                src="/logo-white.png"
                alt="ReadSpeak"
              />
            </a>
            <h2 className="mt-10 text-left text-2xl font-bold leading-9 tracking-tight text-gray-100">
              {isForgotPassword
                ? "Reset your password"
                : isRegistering
                ? "Create an account"
                : "Sign in to your account"}
            </h2>
          </div>

          <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-sm">
            <form
              className="space-y-6"
              onSubmit={!isRegistering ? handleSubmit : handleSubmitRegister}
            >
              {isForgotPassword ? (
                <>
                  <div>
                    <label
                      htmlFor="forgot_email"
                      className="block text-sm font-medium leading-6 text-gray-100"
                    >
                      Email address
                    </label>
                    <div className="mt-2">
                      <input
                        id="forgot_email"
                        name="forgot_email"
                        type="email"
                        required
                        className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 md:py-2 md:text-base lg:text-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <button
                      type="submit"
                      className="flex w-full justify-center rounded-md bg-indigo-800 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-[#FFA53B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    >
                      Submit
                    </button>
                  </div>
                  <p className="mt-4 text-center text-sm text-gray-300">
                    You suddenly remembered?{" "}
                    <button
                      onClick={() => setIsForgotPassword(false)}
                      className="font-semibold text-[#FFA53B] hover:text-gray-100 underline"
                    >
                      Sign in
                    </button>
                  </p>
                </>
              ) : isRegistering ? (
                <>
                  {/* Registration Form */}
                  <div className="grid md:grid-cols-2 md:gap-6">
                    <div>
                      <label
                        htmlFor="username"
                        className="block text-sm font-medium leading-6 text-gray-100"
                      >
                        First name
                      </label>
                      <div className="mt-2">
                        <input
                          id="floating_first_name"
                          name="firstName"
                          type="text"
                          value={formData.firstName}
                          onChange={handleChange}
                          required
                          className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                        />
                      </div>
                    </div>
                    <div>
                      <label
                        htmlFor="floating_last_name"
                        className="block text-sm font-medium leading-6 text-gray-100"
                      >
                        Last name
                      </label>
                      <div className="mt-2">
                        <input
                          id="floating_last_name"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleChange}
                          type="text"
                          required
                          className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="floating_email"
                      className="block text-sm font-medium leading-6 text-gray-100"
                    >
                      Email address
                    </label>
                    <div className="mt-2">
                      <input
                        id="floating_email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="select-role"
                      className="block text-sm font-medium leading-6 text-gray-100"
                    >
                      Select Role
                    </label>
                    <select
                      name="role"
                      defaultValue=""
                      className="block w-full rounded-md"
                      onChange={handleChange}
                      required
                    >
                      <option value="" className="disabled" disabled>
                        Select Role
                      </option>
                      <option value="Student">Student</option>
                      <option value="Teacher">Teacher</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="floating_password"
                      className="block text-sm font-medium leading-6 text-gray-100"
                    >
                      Password
                    </label>
                    <div className="mt-2">
                      <input
                        id="floating_password"
                        name="password"
                        type="password"
                        onChange={handleChange}
                        required
                        className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="floating_confirm_password"
                      className="block text-sm font-medium leading-6 text-gray-100"
                    >
                      Confirm password
                    </label>
                    <div className="mt-2">
                      <input
                        id="floating_confirm_password"
                        name="confirmPassword"
                        type="password"
                        onChange={handleChange}
                        required
                        className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                      />
                    </div>
                  </div>
                  <div>
                    <button
                      type="submit"
                      className="flex w-full justify-center rounded-md bg-indigo-800 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-[#FFA53B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                      disabled={loading}
                    >
                      {loading ? "Registering..." : "Register"}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {/* Sign In Form */}
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium leading-6 text-gray-100"
                    >
                      Username
                    </label>
                    <div className="mt-2">
                      <input
                        id="email"
                        name="email"
                        type="text"
                        value={email}
                        onChange={(e) => {
                          let value = e.target.value;

                          // If user types @ or already has @, force it to be @readspeak.com
                          // if (value.includes("@")) {
                          //   value = value.split("@")[0] + "@readspeak.com";
                          // }

                          setEmail(value);
                        }}
                        autoComplete="email"
                        required
                        className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="password"
                        className="block text-sm font-medium leading-6 text-gray-100"
                      >
                        Password
                      </label>
                      <div className="text-sm">
                        {/* <a
                          href="#"
                          onClick={handleForgotPasswordClick}
                          className="font-semibold text-[#FFA53B] hover:text-gray-100 underline"
                        >
                          Forgot password?
                        </a> */}
                      </div>
                    </div>
                    <div className="mt-2 relative">
                      <input
                        id="password"
                        name="password"
                        type={isPasswordVisible ? "text" : "password"} // Toggle between password and text
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="current-password"
                        required
                        className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                      />
                      <button
                        type="button"
                        onClick={togglePasswordVisibility}
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-500"
                      >
                        {isPasswordVisible ? (
                          <EyeOff className="h-5 w-5" /> // EyeOff icon when password is visible
                        ) : (
                          <Eye className="h-5 w-5" /> // Eye icon when password is hidden
                        )}
                      </button>
                    </div>
                  </div>
                  <div>
                    {error && <p className="text-red-500">{error}</p>}
                    <button
                      type="submit"
                      className="flex w-full justify-center rounded-md bg-indigo-800 px-3 py-1.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-[#FFA53B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                      disabled={loading}
                    >
                      {loading ? "Signing in..." : "Sign In"}
                    </button>
                  </div>
                </>
              )}
            </form>

            {/* <p className="mt-10 text-center text-sm text-gray-300">
              {isRegistering
                ? "Already have an account?"
                : isForgotPassword
                ? ""
                : "Don't have an account?"}{" "}
              <button
                onClick={toggleForm}
                className="font-semibold leading-6 text-[#FFA53B] hover:text-gray-100 underline"
              >
                {isRegistering ? "Sign in" : isForgotPassword ? "" : "Register"}
              </button>
            </p> */}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SignIn;
