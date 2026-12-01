import React from "react";
import { Box, Typography } from "@mui/material";

const corners = [
  { top: 0, left: 0, width: "70%", height: "30%", borderTop: 1, borderLeft: 1 },
  { top: 0, right: 0, width: "30%", height: "70%", borderTop: 1, borderRight: 1 },
  { bottom: 0, right: 0, width: "70%", height: "30%", borderBottom: 1, borderRight: 1 },
  { bottom: 0, left: 0, width: "30%", height: "70%", borderBottom: 1, borderLeft: 1 },
];

export default function PortfolioPrinciples({ items }) {
  return (
    <Box component="section" aria-label="How I work" className="container" sx={{ pb: { xs: 4, md: 6 } }}>
      <Box component="dl" sx={{ m: 0, display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" }, gap: { xs: 2, sm: 3 } }}>
        {items.map(({ title, description }) => (
          <Box
            key={title}
            sx={{
              position: "relative",
              p: 2.5,
            }}
          >
            {corners.map(({ width, height, ...edges }, index) => (
              <Box
                key={index}
                component="span"
                aria-hidden="true"
                sx={{
                  ...edges,
                  position: "absolute",
                  width: `calc(${width} - 4px)`,
                  height: `calc(${height} - 4px)`,
                  borderColor: "#b6b6b2",
                  pointerEvents: "none",
                }}
              />
            ))}
            <Typography component="dt" sx={{ fontWeight: 700, color: "var(--accent)" }}>
              {title}
            </Typography>
            <Typography component="dd" sx={{ m: 0, mt: 0.5, color: "var(--muted)" }}>
              {description}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
