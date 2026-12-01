import React from "react";
import { Alert, Box, Button, Link, Typography } from "@mui/material";
import ProjectGallery from "./ProjectGallery.jsx";
import { safeUrl } from "../content.js";

export default function Projects({ items, loading, error, copy }) {
  return (
    <Box component="section" id="projects" aria-labelledby="projects-title" className="container" sx={{ pt: 4 }}>
      <Typography id="projects-title" component="h2" sx={{ fontSize: { xs: "2rem", md: "3rem" }, mb: 4 }}>
        {copy.title}
      </Typography>
      {error && <Alert severity="warning" sx={{ mb: 3 }}>Projects are temporarily unavailable. Please try again later.</Alert>}
      {!error && !items.length && <Typography sx={{ pb: 3, color: "var(--muted)" }}>{loading ? "Loading projects…" : copy.empty}</Typography>}
      {items.map(project => {
        const caseStudy = "#case-study/" + encodeURIComponent(project.slug);
        const liveUrl = safeUrl(project.liveUrl);

        return (
          <Box
            key={project.slug}
            component="article"
            sx={{ display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 1.7fr) minmax(0, 1fr)" }, gap: { xs: 2.5, md: 4 }, borderTop: "1px solid #d5d5d3", py: { xs: 4, md: 6 } }}
          >
            <Box>
              <ProjectGallery project={project} limit={1} />
              {(project.photoCount ?? project.photos.length) > 3 && (
                <Link href={caseStudy} color="inherit" sx={{ display: "inline-block", mt: 1.5 }}>{copy.photos}</Link>
              )}
            </Box>
            <Box sx={{ alignSelf: "center" }}>
              <Typography sx={{ fontSize: ".875rem", color: "var(--muted)", mb: 1 }}>{project.category}</Typography>
              <Typography component="h3" sx={{ fontSize: { xs: "1.5rem", md: "2rem" }, fontWeight: 700 }}>{project.name}</Typography>
              <Typography sx={{ mt: 1 }}>{project.description}</Typography>
              <Typography sx={{ mt: 1.5, color: "var(--muted)" }}>{project.details}</Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2, mt: 3 }}>
                <Button href={caseStudy} variant="contained" disableElevation sx={{ bgcolor: "var(--accent)", textTransform: "none" }}>
                  {copy.caseStudy}
                </Button>
                {liveUrl ? <Link href={liveUrl} color="inherit">{copy.live}</Link> : project.liveSiteReason?.trim() && (
                  <Typography component="span" sx={{ fontSize: ".875rem", color: "var(--muted)" }}>{project.liveSiteReason}</Typography>
                )}
              </Box>
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}
