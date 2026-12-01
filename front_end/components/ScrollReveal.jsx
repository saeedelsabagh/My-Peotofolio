import React, { useLayoutEffect, useRef } from "react";
import { Box } from "@mui/material";

export default function ScrollReveal(props) {
  const element = useRef(null);

  useLayoutEffect(() => {
    const node = element.current;
    if (!window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (node.getBoundingClientRect().top < window.innerHeight) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      node.dataset.reveal = "entered";
      observer.disconnect();
    }, { rootMargin: "0px 0px -32px 0px" });
    observer.observe(node);

    return () => {
      observer.disconnect();
      delete node.dataset.reveal;
    };
  }, []);

  return <Box ref={element} {...props} />;
}
