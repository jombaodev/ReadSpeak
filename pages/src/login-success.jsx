import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext"; // Import useAuth

function LoginSuccessPage() {
  const navigate = useNavigate();
  const { isVerified } = useAuth(); // Use isVerified from AuthContext

  useEffect(() => {
    if (!isVerified) {
      console.log("not verified");
      navigate("/"); // Redirect if token verification failed
    }
  }, [isVerified, navigate]);

  if (!isVerified) {
    return null; // Don't render anything if not verified (already redirecting)
  }

  return (
    <div className="min-h-screen bg-[#0855C1] flex flex-col justify-center">
      <div className="flex flex-col justify-center items-center h-full w-full">
        <h1 className="text-2xl text-white font-bold leading-9 tracking-tight m-5">
          You have successfully Signed in
        </h1>
        <a
          href="/"
          className="font-semibold leading-6 text-[#FFA53B] hover:text-gray-100 underline"
        >
          Return to Homepage
        </a>
      </div>
    </div>
  );
}

export default LoginSuccessPage;
