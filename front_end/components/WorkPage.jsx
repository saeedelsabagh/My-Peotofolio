import React from "react";
import { Alert, Box, Typography } from "@mui/material";
import ProjectGallery from "./ProjectGallery.jsx";

export default function WorkPage({ copy, projects, intro, loading, error }) {
  return (
    <Box component="main" className="container" sx={{ pt: { xs: 4, md: 6 }, pb: 8 }}>
      <Box component="header" sx={{ display: "flex", alignItems: { xs: "flex-start", sm: "flex-end" }, justifyContent: "space-between", flexDirection: { xs: "column", sm: "row" }, gap: 2, mb: { xs: 3, md: 4 } }}>
        <Box>
          <Typography component="h1" sx={{ mt: 0, fontSize: { xs: "2.5rem", md: "3rem" }, fontWeight: 750, lineHeight: 1.1, letterSpacing: "-.04em" }}>
            {intro.title}
          </Typography>
          <Typography sx={{ mt: 1.5, maxWidth: "30rem", fontSize: ".875rem", color: "var(--muted)", lineHeight: 1.6 }}>
            {intro.description}
          </Typography>
        </Box>
        <Typography sx={{ fontFamily: "monospace", fontSize: ".875rem", whiteSpace: "nowrap", color: "var(--muted)" }}>
          {!loading && !error && <><strong>{projects.length}</strong> {projects.length === 1 ? "project" : "projects"}</>}
        </Typography>
      </Box>
      {error && <Alert severity="warning" sx={{ mb: 3 }}>Projects are temporarily unavailable. Please try again later.</Alert>}
      {!error && !projects.length && <Typography sx={{ py: 3, color: "var(--muted)" }}>{loading ? "Loading projects…" : copy.empty}</Typography>}
      {projects.map(project => (
        <Box
          component="a"
          key={project.slug}
          href={"#work/" + encodeURIComponent(project.slug)}
          aria-labelledby={"work-" + project.slug}
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 1fr) minmax(0, 1.45fr)" },
            gap: { xs: 2, md: 5 },
            alignItems: "center",
            borderTop: "1px solid #d5d5d3",
            py: { xs: 3, md: 5 },
          }}
        >
          <Box>
            <Typography sx={{ color: "var(--muted)", fontSize: ".875rem" }}>{project.category}</Typography>
            <Typography id={"work-" + project.slug} component="h2" sx={{ mt: 0.5, fontSize: { xs: "1.5rem", md: "2rem" }, fontWeight: 700 }}>
              {project.name}
            </Typography>
            <Typography sx={{ mt: 1 }}>{project.description}</Typography>
            <Typography sx={{ mt: 1, color: "var(--muted)" }}>{project.details}</Typography>
            <Typography sx={{ mt: 2, color: "var(--accent)", fontWeight: 600, fontSize: ".875rem" }}>
              {copy.caseStudy}
            </Typography>
          </Box>
          <ProjectGallery project={project} limit={1} />
        </Box>
      ))}
    </Box>
  );
}
