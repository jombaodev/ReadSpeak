import Recorder from "recorder-js";
import { navigate } from "react-router-dom";
import { useState, useRef } from "react";

export const startRecording2 = async (
  setAudioContext,
  recorderRef,
  mediaStreamRef,
  setIsRecording,
  setIsPaused, // ✅ Ensure this is here
  setElapsedTime,
  setTimerInterval
) => {
  try {
    const newAudioContext = new (window.AudioContext ||
      window.webkitAudioContext)();
    setAudioContext(newAudioContext);
    const recorder = new Recorder(newAudioContext);
    recorderRef.current = recorder;

    const mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaStreamRef.current = mediaStream;
    await recorder.init(mediaStream);
    await recorder.start();

    console.log("Recording started...");
    setIsRecording(true);
    setIsPaused(false); // ✅ Fix potential issues
    setElapsedTime(0); // Reset elapsed time

    const interval = setInterval(() => {
      setElapsedTime((prev) => {
        console.log("Updating time:", prev + 1);
        return prev + 1;
      });
    }, 1000);

    if (typeof setTimerInterval === "function") {
      setTimerInterval(interval);
    } else {
      console.error("setTimerInterval is not a function", setTimerInterval);
    }
  } catch (error) {
    console.error("Error starting recording:", error);
  }
};







export const stopRecording2 = async (
  e,
  timerInterval,
  recorderRef,
  mediaStreamRef,
  setAudioFile,
  setAudioFile2,
  setIsRecording,
  setElapsedTime,
  setFinalElapsedTime, // ✅ Ensure this is used
  setTimerInterval,
  audioContext,
  elapsedTime // ✅ Pass the current elapsed time
) => {
  e.preventDefault();
  if (!recorderRef.current) return;

  if (timerInterval) {
    clearInterval(timerInterval);
    setTimerInterval(null); // Reset interval reference
  }

  try {
    const { blob } = await recorderRef.current.stop();
    console.log("Recording stopped.");
    const file = new File([blob], "audio.wav", { type: "audio/wav" });
    const file2 = new File([blob], "audio.wav", { type: "audio/wav" });

    setAudioFile(file);
    setAudioFile2(file2);
  } catch (err) {
    console.error("Error stopping recording:", err);
  } finally {
    setIsRecording(false);

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioContext) {
      audioContext.close();
    }

    console.log("Final Recorded Time:", elapsedTime);
    setFinalElapsedTime(elapsedTime); // ✅ Save the recorded time BEFORE resetting
    setElapsedTime(0); // ✅ Reset tracking after saving
  }
};






export const pauseRecording = (setIsPaused, timerInterval) => {
  setIsPaused(true);
  clearInterval(timerInterval);
  console.log("Recording paused");
};

export const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs
    .toString()
    .padStart(2, "0")}`;
};
