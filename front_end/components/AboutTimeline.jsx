import React, { useEffect, useRef } from "react";
import { Box, Typography } from "@mui/material";

const green = "#008a32";

export default function AboutTimeline({ content, editButton }) {
  const track = useRef(null);

  useEffect(() => {
    const list = track.current;
    if (!list) return;
    let frame;

    function update() {
      frame = undefined;
      const bounds = list.getBoundingClientRect();
      const position = window.innerHeight * 0.62 - bounds.top;
      const progress = Math.max(0, Math.min(100, position / bounds.height * 100));
      list.style.setProperty("--timeline-progress", progress + "%");
      for (const step of list.children) {
        step.toggleAttribute("data-reached", step.offsetTop + 35 <= position);
      }
    }

    function schedule() {
      if (frame === undefined) frame = requestAnimationFrame(update);
    }

    const observer = new ResizeObserver(schedule);
    observer.observe(list);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, [content.steps]);

  if (!content.steps.length && !editButton) return null;

  return (
    <Box component="section" className="container" aria-labelledby="about-timeline-title" sx={{ py: { xs: 4, md: 6 }, bgcolor: "#efefed" }}>
      {editButton}
      <Typography sx={{ font: ".65rem monospace", letterSpacing: ".15em", color: "var(--muted)", textTransform: "uppercase" }}>
        {content.eyebrow}
      </Typography>
      <Typography id="about-timeline-title" component="h2" sx={{ mt: 1, mb: 3.5, fontSize: { xs: "1.5rem", md: "2rem" }, fontWeight: 750 }}>
        {content.title}
      </Typography>
      {!!content.steps.length && <Box component="ol" ref={track} sx={{
        position: "relative", listStyle: "none", m: 0, pl: { xs: 2.5, md: 5 },
        "&::before": {
          content: '""', position: "absolute", left: 4, top: 0, bottom: 0, width: "1px",
          background: `linear-gradient(${green} var(--timeline-progress, 0%), #cfd2cd 0)`,
        },
      }}>
        {content.steps.map((step, index) => (
          <Box component="li" key={step.id ?? index} sx={{
            display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "minmax(8rem, 11rem) minmax(0, 31rem)" },
            gap: { xs: 1, sm: 2 }, py: 3, borderTop: "1px solid #d5d5d3", overflowWrap: "anywhere",
          }}>
            <Box aria-hidden="true" sx={{
              position: "absolute", left: 0, mt: "7px", width: "9px", height: "9px", borderRadius: "50%",
              bgcolor: "#efefed", border: "1px solid #cfd2cd",
              "[data-reached] > &": { bgcolor: green, borderColor: green, boxShadow: "inset 0 0 0 2px #efefed" },
            }} />
            <Box>
              <Typography sx={{ font: ".65rem monospace", letterSpacing: ".13em", color: "var(--muted)", textTransform: "uppercase" }}>
                {step.period}
              </Typography>
              <Typography component="h3" sx={{ mt: 0.5, fontWeight: 750, pr: { sm: 2 } }}>{step.title}</Typography>
            </Box>
            <Box sx={{ color: "var(--muted)" }}>
              <Typography sx={{ fontSize: ".9375rem", lineHeight: 1.6, whiteSpace: "pre-line" }}>{step.description}</Typography>
              {step.highlights?.trim() && <Box component="ul" sx={{ pl: 2, mt: 1, mb: 0, fontSize: ".875rem", "& li::marker": { color: green } }}>
                {step.highlights.split(/\r?\n/).filter(text => text.trim()).map((text, point) => <li key={point}>{text}</li>)}
              </Box>}
            </Box>
          </Box>
        ))}
      </Box>}
    </Box>
  );
}
