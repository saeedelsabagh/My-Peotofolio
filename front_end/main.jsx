import React from "react";
import { createRoot } from "react-dom/client";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import "@fontsource-variable/nunito-sans";
import HomePage from "./components/HomePage.jsx";
import "./styles.css";

const theme = createTheme({
  typography: { fontFamily: "var(--site-font)" },
});

createRoot(document.getElementById("root")).render(
  <ThemeProvider theme={theme}>
    <HomePage />
  </ThemeProvider>,
);
