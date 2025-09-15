# ReadSpeak

**ReadSpeak** is a web application designed as an educational tool to assist primary-level students and teachers in improving English pronunciation and comprehension. This was my undergraduate thesis project, focusing on the development of a full-stack solution with a focus on machine learning integration.

## Key Features

-   **Pronunciation Assessment:** Utilizes a machine learning model to detect phonemes from a student's audio recording, providing a detailed pronunciation score.
-   **Comprehension Quizzes:** Administers multiple-choice quizzes and exercises based on the DepEd CRLA curriculum.
-   **Teacher Dashboard:** An admin panel where teachers can create custom assessments, track student submissions, and monitor progress.

## Technology Stack

**Backend**
-   **Python FastAPI:** A modern, fast web framework for building the APIs.
-   **Hugging Face:** Used to leverage the **Wav2Vec2Phoneme** model for audio processing and phoneme detection.
-   **PostgreSQL:** The primary database for storing user, assessment, and progress data.
-   **Supabase:** Used to host the PostgreSQL database and manage backend services.

**Frontend**
-   **React:** A JavaScript library for building the user interface.
-   **Tailwind CSS:** A utility-first CSS framework for styling.

## Project Status

This project is complete and was submitted as an undergraduate thesis.
