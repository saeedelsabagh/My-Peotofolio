import React, { useState } from "react";
import { Box, Button, Link, Typography } from "@mui/material";
import { safeUrl } from "../content.js";
import ContactForm from "./ContactForm.jsx";

export default function ProjectSupport({ support, formLabels, project, emailUrl }) {
  const email = safeUrl(emailUrl, ["mailto:"]);
  const [showForm, setShowForm] = useState(false);

  return (
    <Box component="section" id="proof" aria-labelledby="support-title" className="container" sx={{ pb: { xs: 2, md: 3 } }}>
      <Box sx={{
        borderTop: "1px solid #d5d5d3", pt: { xs: 1.5, md: 2 },
        display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 2fr) minmax(0, 1fr)" },
        gap: { xs: 2, md: 3 }, alignItems: "center",
      }}>
        <Box>
          <Typography id="support-title" component="h2" sx={{ fontSize: { xs: "1.375rem", md: "1.75rem" }, lineHeight: 1.15, fontWeight: 700, fontFamily: "inherit" }}>
            {support.title}
          </Typography>
          <Typography sx={{ mt: 0.75, fontSize: ".875rem", maxWidth: "42ch", color: "var(--muted)" }}>{support.description}</Typography>
          <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1, mt: 1 }}>
            <Button href={email} onClick={email ? undefined : () => setShowForm(true)} size="small" variant="contained" disableElevation sx={{ bgcolor: "var(--accent)", color: "#fff", textTransform: "none", minWidth: 0, px: 1.75, py: 0.625, fontSize: ".875rem" }}>
              {support.emailButton}
            </Button>
            <Button
              type="button"
              color="inherit"
              aria-expanded={showForm}
              aria-controls={showForm ? "support-contact-form" : undefined}
              onClick={() => setShowForm(open => !open)}
              sx={{ mt: 0.5, p: 0, minWidth: 0, fontSize: ".75rem", textTransform: "none", textDecoration: "underline" }}
            >
              {support.formButton}
            </Button>
          </Box>
          {showForm && <ContactForm copy={formLabels} />}
        </Box>
        {project && (
          <Box sx={{ borderLeft: "1px solid #d5d5d3", pl: 2 }}>
            <Typography sx={{ color: "var(--muted)", fontSize: ".75rem" }}>{support.projectLabel}</Typography>
            <Link href={"#case-study/" + encodeURIComponent(project.slug)} color="inherit" sx={{ display: "inline-block", mt: 0.25, fontSize: "1rem", fontWeight: 700 }}>
              {project.name}
            </Link>
          </Box>
        )}
      </Box>
    </Box>
  );
}
