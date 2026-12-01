import React from "react";
import { Box, Link, Typography } from "@mui/material";
import { safeUrl } from "../content.js";

export default function AboutPage({ content, avatarUrl, name }) {
  const portrait = safeUrl(content.imageUrl) || safeUrl(avatarUrl);
  const paragraphs = content.description.split(/\n\s*\n/).filter(text => text.trim());

  return (
    <Box component="main" className="container" sx={{
      py: { xs: 3, md: 4 }, display: "grid", alignItems: "start",
      gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 5fr) minmax(0, 6fr)" },
      gap: { xs: 3, md: 4 }, minHeight: "50vh",
    }}>
      <Box component="figure" sx={{ m: 0, width: "100%", maxWidth: { xs: "20rem", md: "27rem" } }}>
        <Box sx={{ aspectRatio: "4 / 5", bgcolor: "#e1e3e5" }}>
          {portrait && <Box component="img" src={portrait} alt={name} sx={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />}
        </Box>
      </Box>
      <Box sx={{ maxWidth: "40rem" }}>
        <Typography component="h1" sx={{
          fontSize: { xs: "2.25rem", md: "clamp(2.5rem, 4.2vw, 3.625rem)" },
          fontWeight: 750, lineHeight: 1.08, letterSpacing: "-.035em", whiteSpace: "pre-line",
          overflowWrap: "anywhere",
        }}>
          {content.title}
        </Typography>
        <Box sx={{ mt: 2.5, color: "var(--muted)" }}>
          {paragraphs.map((text, index) => (
            <Typography key={index} component="p" sx={{ mb: { xs: 1.75, md: 2.5 }, fontSize: { xs: ".9375rem", md: "1.25rem" }, lineHeight: 1.5, whiteSpace: "pre-line" }}>
              {text}
            </Typography>
          ))}
        </Box>
        {content.contactLabel && (
          <Link href="#contact" color="inherit" underline="hover" sx={{ display: "inline-block", mt: 2.5, fontSize: ".875rem" }}>
            {content.contactLabel} <span aria-hidden="true">↗</span>
          </Link>
        )}
      </Box>
    </Box>
  );
}
