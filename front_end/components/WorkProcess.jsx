import React, { useEffect, useRef, useState } from "react";
import { Box, Typography } from "@mui/material";
import "@fontsource/noto-kufi-arabic/arabic-800.css";

const quickTransition = {
  "@media (prefers-reduced-motion: no-preference)": {
    transition: "color 150ms ease-out, background-color 150ms ease-out, border-color 150ms ease-out, width 150ms ease-out, left 150ms ease-out, box-shadow 150ms ease-out",
  },
};

export default function WorkProcess({ process }) {
  const timeline = useRef(null);
  const [selected, setSelected] = useState(0);
  const count = process.steps.length;

  useEffect(() => {
    if (!count) return;

    const desktop = window.matchMedia("(min-width: 900px)");
    let frame;

    function update() {
      frame = undefined;
      const list = timeline.current;
      const height = window.innerHeight;
      if (desktop.matches) {
        const top = list.getBoundingClientRect().top;
        const progress = Math.max(0, Math.min(1, (height * 0.84 - top) / Math.min(240, height * 0.32)));
        setSelected(Math.round(progress * (count - 1)));
        return;
      }

      let current = 0;
      Array.from(list.children).forEach((step, index) => {
        if (step.getBoundingClientRect().top <= height * 0.78) current = index;
      });
      setSelected(current);
    }

    function schedule() {
      if (frame === undefined) frame = requestAnimationFrame(update);
    }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, [count]);

  if (!count) return null;

  return (
    <Box component="section" className="container" aria-labelledby="process-title" sx={{ "--process-active": "#008a32", borderTop: "1px solid #d5d5d3", pt: 2.5, pb: { xs: 5, md: 8 } }}>
      <Typography id="process-title" component="h2" sx={{ fontSize: { xs: "1.5rem", md: "2rem" }, fontWeight: 700 }}>
        {process.title}
      </Typography>
      <Typography sx={{ mt: 1, maxWidth: "48ch", color: "var(--muted)" }}>{process.description}</Typography>
      <Box
        ref={timeline}
        component="ol"
        sx={{
          position: "relative", display: "grid", gridTemplateColumns: { xs: "1fr", md: `repeat(${count}, minmax(0, 1fr))` },
          listStyle: "none", m: 0, mt: { xs: 3, md: 5 }, p: 0,
          "&::before, &::after": { content: '""', position: "absolute", display: { xs: "none", md: "block" }, pointerEvents: "none" },
          "&::before": { top: "55px", left: `${50 / count}%`, width: `${100 - 100 / count}%`, height: "2px", bgcolor: "#d5d5d3" },
          "&::after": {
            top: "50px",
            left: `${(selected + 0.5) * 100 / count}%`,
            width: selected < count - 1 ? `${45 / count}%` : 0,
            height: "12px",
            background: "radial-gradient(circle, var(--process-active) 4px, transparent 5px) center / 10px 10px no-repeat, linear-gradient(var(--process-active), var(--process-active)) center / 100% 2px no-repeat",
            ...quickTransition,
          },
        }}
      >
        {process.steps.map(({ title, arabic, description }, index) => {
          const active = index === selected;

          return (
            <Box component="li" key={title} aria-current={active ? "step" : undefined} sx={{ borderTop: { xs: "1px solid #d5d5d3", md: 0 }, py: { xs: 1.5, md: 0 }, textAlign: { md: "center" } }}>
              <Box sx={{
                display: "inline-flex", alignItems: "center", flexDirection: { xs: "row", md: "column" }, gap: { xs: 1.25, md: 1.5 },
                color: active ? "var(--process-active)" : "var(--text)", ...quickTransition,
              }}>
                <Typography component="span" lang="ar" dir="rtl" sx={{ height: "30px", lineHeight: "30px", fontSize: "1.3rem", fontFamily: "Noto Kufi Arabic, Tahoma, sans-serif", fontWeight: 800, color: active ? "var(--process-active)" : "#777774", ...quickTransition }}>{arabic}</Typography>
                <Box component="span" aria-hidden="true" sx={{
                  zIndex: 1, position: "relative", display: { xs: "none", md: "grid" }, placeItems: "center", width: 28, height: 28,
                  bgcolor: "#f1f1f0", border: "2px solid", borderRadius: "50%", borderColor: active ? "var(--process-active)" : "#d5d5d3",
                  boxShadow: active ? "0 0 0 10px #008a3240" : "none",
                  ...quickTransition,
                  "&::after": { content: '""', width: 8, height: 8, borderRadius: "50%", bgcolor: active ? "var(--process-active)" : "transparent", ...quickTransition },
                }} />
                <Typography component="span" sx={{ fontFamily: "Courier New, monospace", fontSize: "1.125rem", fontWeight: 700, letterSpacing: ".1em", color: "var(--text)" }}>
                  {String(index + 1).padStart(2, "0")} {title}
                </Typography>
              </Box>
              <Typography sx={{ mt: { xs: 0.5, md: 2 }, mx: { md: "auto" }, px: { md: 1 }, maxWidth: "25ch", fontSize: ".875rem", color: "var(--muted)" }}>{description}</Typography>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
