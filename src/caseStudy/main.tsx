import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import CaseStudyApp from "./CaseStudyApp";
import "../index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <CaseStudyApp />
  </StrictMode>
);
