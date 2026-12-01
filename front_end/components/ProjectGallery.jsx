import React from "react";
import ScrollReveal from "./ScrollReveal.jsx";
import { Box, Typography } from "@mui/material";
import { safeUrl } from "../content.js";

export default function ProjectGallery({ project, limit }) {
  return (
    <Box sx={{ display: "grid", gridTemplateColumns: limit ? "repeat(2, minmax(0, 1fr))" : "minmax(0, 1fr)", gap: 1.5 }}>
      {project.photos.slice(0, limit).map(({ id, title, url, description }, index) => {
        const image = safeUrl(url);

        return (
          <ScrollReveal data-reveal-media
            component="figure"
            key={id ?? index}
            sx={{ gridColumn: limit && index === 0 ? "1 / -1" : undefined, m: 0, minWidth: 0 }}
          >
            <Box sx={{ "&:not(:has(img:not([hidden])))": { display: "grid", alignContent: "center", aspectRatio: "16 / 10", p: "7%", bgcolor: project.coverColor }, "&:has(img:not([hidden])) > div": { display: "none" } }}>
              <Box aria-hidden="true">
                <Typography sx={{ fontSize: ".75rem", fontWeight: 700 }}>{project.name}</Typography>
                <Typography sx={{ mt: 1, fontSize: !limit || index === 0 ? "clamp(1.35rem, 3vw, 2.75rem)" : "clamp(1rem, 1.6vw, 1.5rem)", fontWeight: 700, lineHeight: 1.1 }}>
                  {title}
                </Typography>
                <Box sx={{ mt: 2, height: 2, width: "28%", bgcolor: "currentColor", opacity: 0.25 }} />
              </Box>
              {image && (
                <Box
                  component="img"
                  src={image}
                  alt={title}
                  loading="lazy"
                  onError={event => { event.currentTarget.hidden = true; }}
                  sx={{ display: "block", width: "100%", height: "auto", "&[hidden]": { display: "none" } }}
                />
              )}
            </Box>
            {(!limit || !image) && <Box component="figcaption" sx={{ px: 1.5, py: 1 }}>
              <Typography sx={{ fontSize: limit ? ".8rem" : "1rem", fontWeight: limit ? 400 : 700 }}>{title}</Typography>
              {!limit && description && (
                <Typography sx={{ mt: 0.5, fontSize: ".875rem", color: "var(--muted)" }}>{description}</Typography>
              )}
            </Box>}
          </ScrollReveal>
        );
      })}
    </Box>
  );
}
