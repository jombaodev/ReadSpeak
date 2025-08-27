import { useEffect, useState, useRef } from "react";
import api from "./api";
import { useNavigate } from "react-router-dom";
import { Star, StarHalf } from "lucide-react";

export const useStudentAssessmentHistory = (targetStudent) => {
  const [stageAttempts, setStageAttempts] = useState([]);
  const [error, setError] = useState(null);
  const [selectedAttempt, setSelectedAttempt] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [totalStars, setTotalStars] = useState(0);
  const [isProfileVisible, setIsProfileVisible] = useState(true);
  const profileRef = useRef(null);

  const navigate = useNavigate(); // Use the hook here

  const handleViewResultClick = (attempt) => {
    let path = "";
    let state = { sub_id: attempt.history_id };

    if (attempt.attempt_type === "Pronunciation") {
      path = "/PhonemeSubmissions";
      state.assessment_id = attempt.pronunciation_assessment_id;
    } else if (attempt.attempt_type === "Comprehension") {
      path = "/ComprehensionSubmissions";
    }

    navigate(path, { state: state });
    // navigate("/PhonemeSubmissions", {
    //   state: {
    //     assessment_id: attempt.assessment_id, // Use the relevant ID from attempt
    //     sub_id: attempt.history_id, // Use the history ID
    //   },
    // });
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedAttempt(null);
  };

  const getStarRating = (score) => {
    const stars = [];
    let fullStars = 0;
    let hasHalfStar = false;

    if (score >= 85) fullStars = 5;
    else if (score >= 75) {
      fullStars = 4;
      hasHalfStar = true;
    } else if (score >= 65) fullStars = 4;
    else if (score >= 55) {
      fullStars = 3;
      hasHalfStar = true;
    } else if (score >= 45) fullStars = 3;
    else if (score >= 35) {
      fullStars = 2;
      hasHalfStar = true;
    } else if (score >= 25) fullStars = 2;
    else if (score >= 15) {
      fullStars = 1;
      hasHalfStar = true;
    } else if (score >= 5) fullStars = 1;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Star key={i} className="w-5 h-5 text-yellow-500 fill-current" />
      );
    }

    if (hasHalfStar) {
      stars.push(
        <StarHalf key="half" className="w-5 h-5 text-yellow-500 fill-current" />
      );
    }

    while (stars.length < 5) {
      stars.push(
        <Star
          key={stars.length}
          className="w-5 h-5 text-gray-300 fill-current"
        />
      );
    }

    return <div className="flex">{stars}</div>;
  };

  const getNumericStarRating = (score) => {
    let fullStars = 0;
    let hasHalfStar = false;

    if (score >= 85) fullStars = 5;
    else if (score >= 75) {
      fullStars = 4;
      hasHalfStar = true;
    } else if (score >= 65) fullStars = 4;
    else if (score >= 55) {
      fullStars = 3;
      hasHalfStar = true;
    } else if (score >= 45) fullStars = 3;
    else if (score >= 35) {
      fullStars = 2;
      hasHalfStar = true;
    } else if (score >= 25) fullStars = 2;
    else if (score >= 15) {
      fullStars = 1;
      hasHalfStar = true;
    } else if (score >= 5) fullStars = 1;

    return fullStars + (hasHalfStar ? 0.5 : 0);
  };

  const calculateTotalStars = (stages) => {
    let total = 0;
    stages.forEach((stage) => {
      stage.attempts.forEach((attempt) => {
        total += getNumericStarRating(attempt.score);
      });
    });
    setTotalStars(total);
  };

  useEffect(() => {
    api
      .get(`/stages/student/progress/${targetStudent.student.student_id}`)
      .then((response) => {
        setStageAttempts(response.data);
        calculateTotalStars(response.data); // Calculate total stars
      })
      .catch((error) => {
        setError(
          error.response ? error.response.data.detail : "An error occurred"
        );
      });
  }, [targetStudent.student.student_id]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsProfileVisible(entry.isIntersecting);
      },
      { root: null, threshold: 0.1 }
    );

    if (profileRef.current) {
      observer.observe(profileRef.current);
    }

    return () => {
      if (profileRef.current) {
        observer.unobserve(profileRef.current);
      }
    };
  }, []);

  return {
    stageAttempts,
    error,
    selectedAttempt,
    showModal,
    totalStars,
    isProfileVisible,
    profileRef,
    handleViewResultClick,
    handleCloseModal,
    getStarRating,
  };
};
