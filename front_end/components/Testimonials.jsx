import React from "react";
import { Box, Button, Paper, Typography } from "@mui/material";
import ScrollReveal from "./ScrollReveal.jsx";
import { safeUrl } from "../content.js";

export default function Testimonials({ items, copy }) {
  if (!items?.length) return null;

  return (
    <Box component="section" className="container" aria-labelledby="testimonials-title" sx={{ pb: 6 }}>
      <Typography id="testimonials-title" component="h2" sx={{ fontSize: { xs: "1.5rem", md: "2rem" }, fontWeight: 700 }}>
        {copy.title}
      </Typography>
      <Typography sx={{ mt: 0.75, mb: 3, color: "var(--muted)" }}>
        {copy.description}
      </Typography>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, "& > *": { minWidth: 0, flex: { xs: "1 1 100%", md: "1 1 30%" } } }}>
        {items.map(({ name, project, arabic, english, originalUrl }, index) => {
          const original = safeUrl(originalUrl);

          return (
            <ScrollReveal key={items[index].id ?? index}>
              <Paper variant="outlined" square component="figure" sx={{ p: 2.5, height: "100%", display: "flex", flexDirection: "column", bgcolor: "#fafaf9" }}>
                <Box component="blockquote" sx={{ m: 0, mb: 2.5 }}>
                  <Typography lang="ar" dir="rtl" sx={{ fontFamily: "Tahoma, Arial, sans-serif", lineHeight: 1.8, fontWeight: 600 }}>
                    {arabic}
                  </Typography>
                  <Typography lang="en" sx={{ mt: 1.25, fontSize: ".875rem", color: "var(--muted)" }}>
                    {english}
                  </Typography>
                </Box>
                <Box component="figcaption" sx={{ mt: "auto", pt: 1.5, borderTop: "1px solid #d5d5d3", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                  <Box>
                    <Typography sx={{ fontSize: ".875rem", fontWeight: 700 }}>{name}</Typography>
                    <Typography sx={{ fontSize: ".8125rem", color: "var(--muted)" }}>{project}</Typography>
                  </Box>
                  {original && <Button href={original} target="_blank" rel="noopener noreferrer" variant="outlined" size="small" sx={{ fontSize: ".75rem", textTransform: "none" }}>
                    {copy.originalLabel}
                  </Button>}
                </Box>
              </Paper>
            </ScrollReveal>
          );
        })}
      </Box>
    </Box>
  );
}
