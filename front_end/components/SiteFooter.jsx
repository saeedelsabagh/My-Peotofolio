import React, { useState } from "react";
import { Box, Button, IconButton, Link, Tooltip, Typography } from "@mui/material";
import { safeUrl } from "../content.js";
import ContactForm from "./ContactForm.jsx";

export default function SiteFooter({ portfolio, showContact = true }) {
  const [showForm, setShowForm] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const { name, emailUrl, footer } = portfolio;
  const email = safeUrl(emailUrl, ["mailto:"]);
  const links = [
    ["LinkedIn", safeUrl(footer.linkedinUrl)],
    ["GitHub", safeUrl(footer.githubUrl)],

  ];

  const emailAddress = email?.slice(7).split("?")[0];

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopyStatus("Copied");
    } catch {
      setCopyStatus("Could not copy");
    }
  }

  return (
    <Box component="footer" sx={{ bgcolor: "#f1f1f0" }}>
      {showContact && (
        <Box component="section" id="get-in-touch" aria-labelledby="footer-contact-title" sx={{ bgcolor: "var(--footer-tone)", py: { xs: 4, md: 5 } }}>
          <Box className="container">
            <Box sx={{
              display: "grid",
              gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 1fr) auto" },
              alignItems: "center",
              gap: { xs: 2.5, md: 4 },
            }}>
              <Box>
                <Typography id="footer-contact-title" component="h2" sx={{ fontWeight: 750, lineHeight: 1.25 }}>
                  {footer.title}
                </Typography>
                <Typography sx={{ mt: 0.75, maxWidth: "55ch", color: "var(--muted)", fontSize: ".875rem", lineHeight: 1.55 }}>{footer.description}</Typography>
                <Typography sx={{ mt: 0.75, color: "var(--muted)", fontSize: ".8125rem" }}>{footer.note}</Typography>
              </Box>
              <Box sx={{
                display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1.5,
                borderLeft: { md: "1px solid #b8bdc4" }, pl: { md: 3 },
              }}>
                <Button href={email} onClick={email ? undefined : () => setShowForm(true)} variant="contained" disableElevation sx={{ minHeight: 40, px: 2.5, textTransform: "none" }}>
                  {footer.emailButton}
                </Button>
                <Button type="button" aria-expanded={showForm} aria-controls={showForm ? "footer-contact-form" : undefined} onClick={() => setShowForm(open => !open)} sx={{ px: 1, color: "var(--text)", textTransform: "none", textDecoration: "underline" }}>
                  {footer.formButton}
                </Button>
              </Box>
            </Box>
            {showForm && <ContactForm copy={portfolio.formLabels} id="footer-contact-form" />}
          </Box>
        </Box>
      )}
      <Box className="container" sx={{ pt: { xs: 3, md: 5.75 }, pb: { xs: 2, md: 3 } }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2 }}>
          <Box>
            <Typography sx={{ fontWeight: 700 }}>{name}</Typography>
            <Typography sx={{ mt: 0.25, fontSize: ".875rem", color: "var(--muted)" }}>{footer.bio}</Typography>
          </Box>
          <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2 }}>
            {links.map(([label, href]) => href && <Link key={label} href={href} underline="hover" color="inherit" sx={{ fontSize: ".875rem" }}>{label}</Link>)}
            {emailAddress && (
              <Box sx={{ position: "relative", display: "flex", alignItems: "center", gap: 0.25 }}>
                <Link href={email} underline="hover" color="inherit" sx={{ font: ".75rem monospace", overflowWrap: "anywhere" }}>{emailAddress}</Link>
                <Tooltip title={copyStatus || "Copy email address"}>
                  <IconButton aria-label="Copy email address" size="small" onClick={copyEmail} onMouseLeave={() => setCopyStatus("")} onBlur={() => setCopyStatus("")} sx={{ fontSize: ".875rem" }}>{"\u29c9"}</IconButton>
                </Tooltip>
                <Box component="span" role="status" sx={{ position: "absolute", insetInlineStart: 0, width: "1px", height: "1px", overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" }}>{copyStatus}</Box>
              </Box>
            )}
          </Box>
        </Box>
        <Box sx={{ mt: { xs: 3, md: 5 }, pt: 2, borderTop: "1px solid #d5d5d3", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 1.25, color: "var(--muted)" }}>
          <Typography sx={{ fontSize: ".625rem", fontFamily: "monospace", letterSpacing: ".14em" }}>{footer.tagline}</Typography>
          <Typography sx={{ fontSize: ".75rem" }}>{"\u00a9"} {new Date().getFullYear()} {"\u2014"} {footer.credit}</Typography>
        </Box>
      </Box>
    </Box>
  );
}
