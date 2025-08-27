import Shepherd from "shepherd.js";
import "shepherd.js/dist/css/shepherd.css";
import { useNavigate } from "react-router-dom";

export function createTour(isAuthenticated, navigate) {
  const tour = new Shepherd.Tour({
    defaultStepOptions: {
      cancelIcon: { enabled: true },
      classes: "shadow-md bg-purple-dark",
      scrollTo: { behavior: "smooth", block: "center" },
    },
    useModalOverlay: true,
  });

  const welcomeMessage = isAuthenticated
    ? "Welcome back to ReadSpeak! Let’s explore the features."
    : "Welcome to ReadSpeak! Click next to continue.";

  // Step 1: Highlight the Logo
  tour.addStep({
    id: "welcome",
    text: welcomeMessage,
    attachTo: { element: 'img[alt="Logo"]', on: "bottom" },
    buttons: [{ text: "Next", action: tour.next.bind(tour) }],
  });

  // Step 2: Highlight the Student Profile in Navbar
  tour.addStep({
    id: "student-profile",
    text: "This is your Student Profile. Click here to view your reading history, collections, and reading results.",
    attachTo: { element: ".student-profile-btn", on: "bottom" },
    buttons: [{ text: "Next", action: tour.next.bind(tour) }],
  });

  // Step 3: Highlight the "Check our Story List" Button
  tour.addStep({
    id: "story-list",
    text: "Click here to explore the available stories for reading practice!",
    attachTo: { element: ".story-list-btn", on: "bottom" },
    buttons: [
      {
        text: "Next",
        action: () => {
          navigate("/level"); // Navigate to Level.jsx
          setTimeout(() => {
            tour.next();
          }, 1000); // Wait for navigation before continuing the tour
        },
      },
    ],
  });

  // Step 4: Highlight the "Choose Your Level" Button in Level.jsx
  tour.addStep({
    id: "level-selection-btn",
    text: "This is where you choose a stage level for your reading passage!",
    attachTo: { element: ".level-select-btn", on: "bottom" },
    buttons: [
      {
        text: "OK",
        action: () => {
          tour.complete(); // Ends the tour
        },
      },
    ],
  });

  const observer = new MutationObserver(() => {
    const startButton = document.querySelector(".start-btn");
    if (startButton) {
      startButton.addEventListener("click", () => {
        localStorage.setItem("startPronunciationTour", "true");
      });
      observer.disconnect(); // Stop observing once button is found
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });

  return tour;
}
