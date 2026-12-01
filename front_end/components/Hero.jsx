import React from "react";
import { Avatar, Box, Button, Link } from "@mui/material";
import { safeUrl } from "../content.js";
import FeaturedProject from "./FeaturedProject.jsx";

export default function Hero({ portfolio }) {
  const bookingEmail = safeUrl(portfolio.emailUrl, ["mailto:"]);
  const bookingUrl = bookingEmail
    ? bookingEmail.split("?")[0] + "?subject=" + encodeURIComponent(portfolio.hero.bookingLabel)
    : undefined;
  const messageUrl = safeUrl(portfolio.messageUrl, ["https:", "http:", "mailto:", "tel:"]);

  return (
    <Box component="section" className={portfolio.featuredProject ? "container hero" : "container hero hero-without-project"} aria-labelledby="headline">
      <section id="about">
        <Avatar className="avatar" src={safeUrl(portfolio.avatarUrl)} alt="" sx={{ width: "clamp(3rem, 5vw, 5rem)", height: "clamp(3rem, 5vw, 5rem)" }}>
          <span />
        </Avatar>
        <h1 id="headline">
          {portfolio.headline.map(({ text, accent, accentPrefix }, index) => (
            <span key={index} className={accent ? "accent" : undefined}>{accentPrefix && <strong className="accent">{accentPrefix}{" "}</strong>}{text}{" "}</span>
          ))}
        </h1>
        <p className="description">{portfolio.description}</p>
        {portfolio.currentWork && <p className="current-work">{portfolio.currentWork}</p>}
        <Box className="actions" id="hero-contact" role="group" aria-label="Contact options">
          <Button className="button primary" variant="contained" disableElevation href={bookingUrl} disabled={!bookingUrl}>
            {portfolio.hero.bookingLabel}
          </Button>
          <Link
            component={messageUrl ? "a" : "span"}
            href={messageUrl}
            aria-disabled={!messageUrl || undefined}
            underline="none"
            sx={{ alignSelf: { xs: "center", md: "flex-end" }, fontSize: { xs: "1rem", md: "1.25rem" }, mb: { xs: 0, md: 1.5 }, pb: 0.5, borderBottom: "1px solid", color: "var(--muted)", fontFamily: "inherit" }}
          >
            {portfolio.hero.messageLabel}
          </Link>
        </Box>
      </section>
      {portfolio.featuredProject && <FeaturedProject project={portfolio.featuredProject} />}
    </Box>
  );
}
