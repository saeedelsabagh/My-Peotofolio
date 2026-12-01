import React from "react";
import { Avatar, Box, Link, Typography } from "@mui/material";
import ScrollReveal from "./ScrollReveal.jsx";
import { safeUrl } from "../content.js";

export default function About({ about, name, avatarUrl, resumeUrl }) {
  const portrait = safeUrl(about.imageUrl) || safeUrl(avatarUrl);
  const resume = safeUrl(resumeUrl);

  return (
    <ScrollReveal component="section" className="container" aria-labelledby="about-title" sx={{ borderTop: "1px solid #d5d5d3", pt: { xs: 3, md: 4 }, pb: { xs: 5, md: 7 } }}>
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, alignItems: "center", gap: { xs: 2.5, sm: 4 }, width: "fit-content", mx: "auto" }}>
        <Avatar src={portrait} alt={portrait ? name : ""} sx={{ width: "clamp(7rem, 13vw, 10rem)", height: "clamp(7rem, 13vw, 10rem)", bgcolor: "#d8d8d5", flexShrink: 0 }}>
          <span />
        </Avatar>
        <Box sx={{ maxWidth: "34rem" }}>
          <Typography component="h2" id="about-title" sx={{ fontSize: { xs: "1.125rem", md: "1.375rem" }, fontWeight: 700, lineHeight: 1.35 }}>
            {about.title}
          </Typography>
          <Typography sx={{ mt: 1, color: "var(--muted)", lineHeight: 1.65 }}>{about.description}</Typography>
          <Typography
            aria-hidden="true"
            sx={{ mt: 1.5, fontFamily: '"Segoe Script", "Brush Script MT", cursive', fontStyle: "italic", fontSize: "2.65rem", lineHeight: 1.2, display: "inline-block", transform: "scaleX(1.25)", transformOrigin: "left center" }}
          >
            Saied
          </Typography>
          <Typography sx={{ mt: 0.5, fontWeight: 700 }}>{"\u2014 Saied"}</Typography>
          {resume && <Link href={resume} sx={{ display: "inline-block", mt: 1 }}>{about.resumeLabel}</Link>}
        </Box>
      </Box>
    </ScrollReveal>
  );
}
