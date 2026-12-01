import React, { useEffect, useState } from "react";
import { AppBar, Box, Link, Toolbar } from "@mui/material";
import { safeUrl } from "../content.js";

export default function Navbar({ portfolio, activePage }) {
  const { name, availability, city, location, timeZone, proofUrl, emailUrl, messageUrl } = portfolio;
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const time = now.toLocaleTimeString("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
  });

  const links = [
    [portfolio.navLabels.work, "#work"],
    [portfolio.navLabels.about, "#about"],
    [portfolio.navLabels.proof, safeUrl(proofUrl) || "#proof"],
    [portfolio.navLabels.contact, "#contact"],
    [portfolio.navLabels.email, safeUrl(emailUrl || messageUrl, ["mailto:"])],
  ];

  return (
    <AppBar position="sticky" color="transparent" elevation={0} className="site-header" sx={{ bgcolor: "rgba(248, 248, 246, 0.76)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}>
      <Toolbar disableGutters className="container header-inner" sx={{ justifyContent: "space-between", flexWrap: "wrap" }}>
        <Box className="identity">
          <Link href="#" color="inherit" underline="hover" className="brand">{name}</Link>
          <span className="nav-status" data-busy={portfolio.availableForWork === false || undefined}>{availability} · {location && !location.toLowerCase().startsWith(city.toLowerCase()) ? location + " · " : ""}{city} {time}</span>
        </Box>
        <Box component="nav" aria-label="Main navigation">
          {links.map(([label, href]) => (
            <Link key={label} component={href ? "a" : "span"} href={href}
              aria-current={href === "#" + activePage ? "page" : undefined} aria-disabled={!href || undefined} color="inherit" underline="none"
              sx={{ position: "relative", "&::after": { content: '""', position: "absolute", insetInline: 0, bottom: 0, borderBottom: "1px solid currentColor", transform: "scaleX(0)", "@media (prefers-reduced-motion: no-preference)": { transition: "transform 150ms ease" } }, "&:is(:any-link:hover, :focus-visible, [aria-current=page])::after": { transform: "scaleX(1)" } }}>
              {label}
            </Link>
          ))}
        </Box>
      </Toolbar>
    </AppBar>
  );
}
