import React, { useEffect, useId, useState } from "react";
import mermaid from "mermaid";
import { Box, Code, Text } from "@chakra-ui/react";

let mermaidInitialized = false;

function ensureMermaidInit() {
  if (mermaidInitialized) return;
  mermaid.initialize({
    startOnLoad: false,
    theme: "dark",
    securityLevel: "loose",
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
    themeVariables: {
      darkMode: true,
      background: "#16181D",
      mainBkg: "#19486A",
      primaryColor: "#19486A",
      primaryTextColor: "#F3F4F6",
      primaryBorderColor: "#58CDFF",
      nodeBorder: "#58CDFF",
      lineColor: "#58CDFF",
      textColor: "#F3F4F6",
      secondaryColor: "#23272F",
      tertiaryColor: "#1D2026",
      edgeLabelBackground: "#16181D",
    },
  });
  mermaidInitialized = true;
}

export default function MermaidDiagram({ chart }) {
  const reactId = useId();
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    if (!chart || !chart.trim()) return undefined;
    ensureMermaidInit();

    const renderId = `mmd-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}-${Math.floor(
      Math.random() * 100000
    )}`;
    mermaid
      .render(renderId, chart.trim())
      .then(({ svg: renderedSvg }) => {
        if (active) {
          setSvg(renderedSvg);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(err?.message || "Failed to render diagram");
          setSvg("");
        }
      });

    return () => {
      active = false;
    };
  }, [chart, reactId]);

  if (error) {
    return (
      <Box
        my={4}
        p={4}
        rounded="lg"
        bg="#16181D"
        border="1px solid rgba(255,255,255,0.12)"
        overflowX="auto"
      >
        <Text fontSize="xs" color="gray.400" mb={2}>
          Architecture Diagram (source fallback)
        </Text>
        <Code whiteSpace="pre" display="block" p={2} bg="transparent" color="cyan.200">
          {chart}
        </Code>
      </Box>
    );
  }

  return (
    <Box
      my={5}
      p={4}
      rounded="xl"
      bg="#16181D"
      border="1px solid rgba(88, 205, 255, 0.25)"
      overflowX="auto"
      sx={{
        "& svg": {
          maxWidth: "100%",
          height: "auto",
          margin: "0 auto",
          display: "block",
        },
      }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
