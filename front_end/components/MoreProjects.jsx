import React from "react";
import { Box, Button, Link, Typography } from "@mui/material";

import { safeUrl } from "../content.js";

export default function MoreProjects({ items, copy }) {
  return (
    <Box component="section" className="container" id="more-projects" aria-labelledby="more-projects-title" sx={{ pb: 5 }}>
      <Box sx={{
        borderTop: "1px solid #d5d5d3", pt: 2,
        display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1.5,
      }}>
        <Typography component="h2" id="more-projects-title" sx={{ fontSize: { xs: "1.5rem", md: "2rem" } }}>
          {copy.moreTitle}
        </Typography>
        <Button href="#work" variant="outlined" sx={{ color: "var(--accent)", borderColor: "var(--accent)", textTransform: "none" }}>
          {copy.moreButton}
        </Button>
      </Box>
      {items.length > 0 && (
        <Box sx={{ mt: 2.5, display: "grid", gap: { xs: 1.5, sm: 2.5 }, gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(2, minmax(0, 1fr))" }, "& > :last-child:nth-child(odd)": { gridColumn: "1 / -1" } }}>
          {items.map((project, index) => {
            const fullRow = index === items.length - 1 && items.length % 2 === 1;
            const image = safeUrl(project.photos[0]?.url);
            return (
              <Link key={project.slug} href={"#case-study/" + encodeURIComponent(project.slug)} underline="none" color="inherit"
                sx={{ borderTop: "1px solid #d5d5d3", pt: 1.5, display: "flex", alignItems: "center", gap: fullRow ? { xs: 2, sm: 3, md: 4 } : 1.5, minWidth: 0 }}>
                <Box sx={{ width: fullRow ? { xs: 88, sm: 144, md: 176 } : { xs: 72, sm: 104 }, aspectRatio: "16 / 10", bgcolor: project.coverColor, flexShrink: 0, overflow: "hidden" }}>
                  {image && <Box component="img" src={image} alt="" loading="lazy"
                    sx={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />}
                </Box>
                <Typography component="span" sx={{ fontWeight: 700, fontSize: fullRow ? { xs: "1rem", md: "1.25rem" } : "1rem", overflowWrap: "anywhere" }}>{project.name}</Typography>
                <Box component="span" aria-hidden="true" sx={{ ml: "auto", color: "var(--accent)" }}>↗</Box>
              </Link>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
