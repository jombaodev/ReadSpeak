import { useEffect } from "react";
import { useLocation } from "react-router-dom";

function RouteTracker() {
  const location = useLocation();

  useEffect(() => {
    console.log("Tracking route:", location.pathname); // Debugging
    localStorage.setItem("lastRoute", location.pathname);
  }, [location]);

  return null;
}

export default RouteTracker;
