import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Box,
  Flex,
  Heading,
  Icon,
  Image,
  Link,
  Text,
  useMediaQuery,
} from "@chakra-ui/react";
import { FaFacebook, FaLinkedin, FaPhoneSquare } from "react-icons/fa";

/**
 * Deterministic pseudo-random helper in [0, 1) seeded by string
 */
const seededRand = (seedStr) => {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
};

/**
 * Partition members into balanced rows (top -> bottom) matching a
 * symmetric hexagonal constellation above the batch year hub.
 */
const buildRows = (members, isMobile) => {
  const n = members.length;
  if (n === 0) return [];

  let counts = [];

  if (isMobile) {
    if (n <= 2) {
      counts = [n];
    } else if (n === 3) {
      counts = [2, 1];
    } else if (n === 4) {
      counts = [2, 2];
    } else {
      const numRows = Math.ceil(n / 3);
      let remaining = n;
      for (let r = 0; r < numRows; r++) {
        const rowsLeft = numRows - r;
        const take =
          r === numRows - 1
            ? remaining
            : Math.min(3, Math.ceil(remaining / rowsLeft));
        counts.push(take);
        remaining -= take;
      }
    }
  } else {
    if (n <= 3) {
      counts = [n];
    } else if (n === 4) {
      counts = [2, 2];
    } else if (n === 5) {
      counts = [3, 2];
    } else if (n === 6) {
      counts = [3, 3];
    } else if (n === 7) {
      counts = [4, 3];
    } else if (n === 8) {
      counts = [3, 3, 2];
    } else if (n === 9) {
      counts = [3, 3, 3];
    } else if (n === 10) {
      counts = [4, 3, 3];
    } else if (n === 11) {
      counts = [4, 4, 3];
    } else {
      const bottomCount = n >= 16 ? 4 : 3;
      const upperTotal = n - bottomCount;
      const maxPerRow = n > 16 ? 5 : 4;
      const upperRows = Math.ceil(upperTotal / maxPerRow);
      let remaining = upperTotal;
      for (let r = 0; r < upperRows; r++) {
        const rowsLeft = upperRows - r;
        const take = Math.ceil(remaining / rowsLeft);
        counts.push(take);
        remaining -= take;
      }
      counts.push(bottomCount);
    }
  }

  const rows = [];
  let cursor = 0;
  for (const count of counts) {
    rows.push(
      members.slice(cursor, cursor + count).map((member, idx) => ({
        member,
        nodeId: `node-${cursor + idx}`,
      }))
    );
    cursor += count;
  }
  return rows;
};

/**
 * Build horizontal, inter-row, and year-hub edges for the constellation.
 */
const buildEdges = (rows, year) => {
  const edges = [];
  if (rows.length === 0) return edges;

  // 1. Horizontal sibling edges within each row
  rows.forEach((row, rIdx) => {
    for (let c = 0; c < row.length - 1; c++) {
      const seed = `${year}-h-${rIdx}-${c}`;
      edges.push({
        id: `h-${rIdx}-${c}`,
        from: row[c].nodeId,
        to: row[c + 1].nodeId,
        kind: "horizontal",
        delay: seededRand(seed + "d") * 2.2,
        rand: seededRand(seed),
        rand2: seededRand(seed + "b"),
      });
    }
  });

  // 2. Vertical / diagonal edges between adjacent rows
  for (let r = 0; r < rows.length - 1; r++) {
    const upper = rows[r];
    const lower = rows[r + 1];
    const seen = new Set();

    const addEdge = (uIdx, lIdx) => {
      const key = `${upper[uIdx].nodeId}->${lower[lIdx].nodeId}`;
      if (seen.has(key)) return;
      seen.add(key);
      const seed = `${year}-v-${r}-${uIdx}-${lIdx}`;
      edges.push({
        id: `v-${r}-${uIdx}-${lIdx}`,
        from: lower[lIdx].nodeId,
        to: upper[uIdx].nodeId,
        kind: "vertical",
        delay: seededRand(seed + "d") * 2.5,
        rand: seededRand(seed),
        rand2: seededRand(seed + "b"),
      });
    };

    if (upper.length === lower.length) {
      for (let i = 0; i < upper.length; i++) {
        addEdge(i, i);
      }
    } else if (upper.length > lower.length) {
      for (let u = 0; u < upper.length; u++) {
        const l =
          lower.length === 1
            ? 0
            : Math.round((u / (upper.length - 1)) * (lower.length - 1));
        addEdge(u, l);
      }
      for (let l = 0; l < lower.length; l++) {
        const hasLower = [...seen].some((k) =>
          k.endsWith(`->${lower[l].nodeId}`)
        );
        if (!hasLower) {
          const u = Math.round((l / (lower.length - 1)) * (upper.length - 1));
          addEdge(u, l);
        }
      }
    } else {
      for (let l = 0; l < lower.length; l++) {
        const u =
          upper.length === 1
            ? 0
            : Math.round((l / (lower.length - 1)) * (upper.length - 1));
        addEdge(u, l);
      }
    }
  }

  // 3. Root edges from the year hub up to the bottom row
  const bottomRow = rows[rows.length - 1];
  bottomRow.forEach((item, idx) => {
    const seed = `${year}-hub-${idx}`;
    edges.push({
      id: `hub-${idx}`,
      from: "year-hub",
      to: item.nodeId,
      kind: "hub",
      delay: idx * 0.4 + seededRand(seed + "d") * 0.6,
      rand: seededRand(seed),
      rand2: seededRand(seed + "b"),
    });
  });

  return edges;
};

/**
 * Generate organic, random-feeling smooth Bezier paths that strictly avoid
 * overlapping any node's name/designation text below its avatar circle.
 */
const getTextSafeOrganicPath = (p1, p2, edge) => {
  if (!p1 || !p2) return "";

  const r1 = p1.r || 50;
  const r2 = p2.r || 50;

  if (edge.kind === "horizontal") {
    // Connect right rim of left circle to left rim of right circle (above text)
    const left = p1.x <= p2.x ? p1 : p2;
    const right = p1.x <= p2.x ? p2 : p1;
    const lr = p1.x <= p2.x ? r1 : r2;
    const rr = p1.x <= p2.x ? r2 : r1;

    const sx = left.x + lr;
    const sy = left.y + (edge.rand - 0.5) * 14;
    const ex = right.x - rr;
    const ey = right.y + (edge.rand2 - 0.5) * 14;

    const dx = ex - sx;
    // Gentle upward/organic wave that never dips into the text below
    const arch = -10 - edge.rand * 22;
    const c1x = sx + dx * (0.28 + edge.rand * 0.12);
    const c1y = sy + arch;
    const c2x = ex - dx * (0.28 + edge.rand2 * 0.12);
    const c2y = ey + arch * (edge.rand2 > 0.5 ? 0.8 : 1.15);

    return `M ${sx} ${sy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${ex} ${ey}`;
  }

  if (edge.kind === "hub") {
    // p1 is year-hub, p2 is a bottom-row member
    const dx = p2.x - p1.x;
    const hubHalfW = (p1.w || 140) * 0.38;

    // Start from left/center/right of the hub's top border
    const startOffset =
      Math.abs(dx) < 25 ? 0 : Math.sign(dx) * Math.min(hubHalfW, Math.abs(dx) * 0.25);
    const sx = p1.x + startOffset;
    const sy = p1.y;

    // Enter p2 on its left or right side rim (above its text box!)
    // For center node (dx ~ 0), sweep smoothly around the left or right of its text
    const side =
      Math.abs(dx) < 25 ? (edge.rand > 0.5 ? 1 : -1) : -Math.sign(dx);
    const ex = p2.x + side * r2;
    const ey = p2.y + (edge.rand2 - 0.5) * 12;

    const textClearance = (p2.textHalfW || 75) + 26 + edge.rand * 18;
    const sweepX = p2.x + side * textClearance;
    const textBottomY = p2.textBottom || p2.y + r2 + 65;

    const c1x = sx + (sweepX - sx) * (0.45 + edge.rand * 0.2);
    const c1y = sy - (sy - textBottomY) * 0.55;
    const c2x = sweepX;
    const c2y = ey + (textBottomY - ey) * 0.55;

    return `M ${sx} ${sy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${ex} ${ey}`;
  }

  // Vertical / inter-row: p1 is lower node, p2 is upper node
  const dx = p2.x - p1.x;
  // Depart from upper rim of lower circle (never touches lower text)
  const departSpread = Math.abs(dx) < 20 ? (edge.rand - 0.5) * 24 : Math.sign(dx) * 16;
  const sx = p1.x + departSpread;
  const sy = p1.y - r1;

  // Arrive at left or right side rim of upper circle, sweeping OUTSIDE upper's text box
  const side =
    Math.abs(dx) < 25 ? (edge.rand > 0.5 ? 1 : -1) : -Math.sign(dx);
  const ex = p2.x + side * r2;
  const ey = p2.y + (edge.rand2 - 0.5) * 14;

  const upperTextClearance = (p2.textHalfW || 75) + 24 + edge.rand * 20;
  const upperTextBottom = p2.textBottom || p2.y + r2 + 65;
  const corridorY = (sy + upperTextBottom) / 2 + (edge.rand2 - 0.5) * 18;
  const sweepX = p2.x + side * upperTextClearance;

  const c1x = sx + (sweepX - sx) * (0.35 + edge.rand * 0.2);
  const c1y = Math.min(sy - 20, corridorY);
  const c2x = sweepX;
  const c2y = Math.max(ey, upperTextBottom * 0.35 + ey * 0.65);

  return `M ${sx} ${sy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${ex} ${ey}`;
};

const BatchConstellation = ({ year, members }) => {
  const [isMobile] = useMediaQuery("(max-width: 768px)");
  const containerRef = useRef(null);
  const avatarRefs = useRef({});
  const nodeRefs = useRef({});
  const hubRef = useRef(null);
  const [coords, setCoords] = useState({ nodes: {}, width: 0, height: 0 });
  const [hoveredNode, setHoveredNode] = useState(null);

  const rows = useMemo(
    () => buildRows(members || [], isMobile),
    [members, isMobile]
  );
  const edges = useMemo(() => buildEdges(rows, year), [rows, year]);

  const measurePositions = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const cRect = container.getBoundingClientRect();
    const nextNodes = {};

    Object.entries(avatarRefs.current).forEach(([nodeId, el]) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const nodeEl = nodeRefs.current[nodeId];
      const nRect = nodeEl ? nodeEl.getBoundingClientRect() : r;
      nextNodes[nodeId] = {
        x: r.left - cRect.left + r.width / 2,
        y: r.top - cRect.top + r.height / 2,
        r: r.width / 2,
        textHalfW: nRect.width / 2,
        textBottom: nRect.bottom - cRect.top,
      };
    });

    if (hubRef.current) {
      const hr = hubRef.current.getBoundingClientRect();
      nextNodes["year-hub"] = {
        x: hr.left - cRect.left + hr.width / 2,
        y: hr.top - cRect.top + 2,
        w: hr.width,
        r: 0,
      };
    }

    setCoords({
      nodes: nextNodes,
      width: cRect.width,
      height: cRect.height,
    });
  }, []);

  useLayoutEffect(() => {
    measurePositions();
    const raf = requestAnimationFrame(measurePositions);
    return () => cancelAnimationFrame(raf);
  }, [rows, isMobile, measurePositions]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      measurePositions();
    });
    observer.observe(container);
    window.addEventListener("resize", measurePositions);

    const timer = setTimeout(measurePositions, 250);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measurePositions);
      clearTimeout(timer);
    };
  }, [rows, measurePositions]);

  const connectedSet = useMemo(() => {
    if (!hoveredNode) return null;
    const set = new Set([hoveredNode]);
    edges.forEach((e) => {
      if (e.from === hoveredNode) set.add(e.to);
      if (e.to === hoveredNode) set.add(e.from);
    });
    return set;
  }, [hoveredNode, edges]);

  const filterId = `constellation-glow-${year}`;
  const pulseGradId = `constellation-pulse-${year}`;
  const baseGradId = `constellation-base-${year}`;

  return (
    <Box
      ref={containerRef}
      position="relative"
      w="100%"
      py={{ base: 7, md: 12 }}
      px={{ base: 2, md: 6 }}
      borderRadius="3xl"
      bg="radial-gradient(ellipse at 50% 65%, rgba(88, 205, 255, 0.07) 0%, rgba(10, 16, 32, 0.45) 55%, rgba(6, 9, 19, 0.25) 100%)"
      border="1px solid rgba(88, 205, 255, 0.14)"
      boxShadow="inset 0 0 60px rgba(88, 205, 255, 0.04)"
      overflow="hidden"
      sx={{
        "@keyframes flowPulse": {
          "0%": { strokeDashoffset: 180 },
          "100%": { strokeDashoffset: 0 },
        },
        "@keyframes hubBreath": {
          "0%, 100%": {
            boxShadow:
              "0 0 18px rgba(88, 205, 255, 0.28), inset 0 0 12px rgba(88, 205, 255, 0.12)",
          },
          "50%": {
            boxShadow:
              "0 0 32px rgba(88, 205, 255, 0.52), inset 0 0 18px rgba(88, 205, 255, 0.22)",
          },
        },
      }}
    >
      {/* Subtle ambient background dot grid */}
      <Box
        position="absolute"
        inset="0"
        pointerEvents="none"
        opacity={0.35}
        backgroundImage="radial-gradient(rgba(88, 205, 255, 0.14) 1px, transparent 1px)"
        backgroundSize="28px 28px"
        sx={{
          maskImage:
            "radial-gradient(ellipse at center, black 35%, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 35%, transparent 80%)",
        }}
      />

      {/* SVG Smooth Glowing Connection Layer */}
      {coords.width > 0 && coords.height > 0 && (
        <Box
          as="svg"
          position="absolute"
          top="0"
          left="0"
          w={`${coords.width}px`}
          h={`${coords.height}px`}
          viewBox={`0 0 ${coords.width} ${coords.height}`}
          pointerEvents="none"
          zIndex={1}
        >
          <defs>
            <filter id={filterId} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <linearGradient id={baseGradId} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(56, 189, 248, 0.18)" />
              <stop offset="50%" stopColor="rgba(88, 205, 255, 0.3)" />
              <stop offset="100%" stopColor="rgba(129, 140, 248, 0.2)" />
            </linearGradient>

            <linearGradient
              id={pulseGradId}
              x1="0%"
              y1="100%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="rgba(88, 205, 255, 0)" />
              <stop offset="50%" stopColor="rgba(224, 247, 255, 0.55)" />
              <stop offset="100%" stopColor="rgba(88, 205, 255, 0.4)" />
            </linearGradient>
          </defs>

          {edges.map((edge) => {
            const p1 = coords.nodes[edge.from];
            const p2 = coords.nodes[edge.to];
            const d = getTextSafeOrganicPath(p1, p2, edge);
            if (!d) return null;

            const isHighlighted =
              hoveredNode &&
              (edge.from === hoveredNode || edge.to === hoveredNode);
            const isDimmed = hoveredNode && !isHighlighted;

            return (
              <g
                key={edge.id}
                style={{
                  opacity: isDimmed ? 0.2 : 1,
                  transition: "opacity 0.25s ease",
                }}
              >
                {/* Layer 1: Soft outer glow */}
                <path
                  d={d}
                  fill="none"
                  stroke="rgba(88, 205, 255, 0.08)"
                  strokeWidth={isHighlighted ? 5.5 : 3}
                  strokeLinecap="round"
                  filter={`url(#${filterId})`}
                />

                {/* Layer 2: Crisp core line */}
                <path
                  d={d}
                  fill="none"
                  stroke={`url(#${baseGradId})`}
                  strokeWidth={isHighlighted ? 1.8 : 1}
                  strokeLinecap="round"
                />

                {/* Layer 3: Animated light streak */}
                <path
                  d={d}
                  fill="none"
                  stroke={`url(#${pulseGradId})`}
                  strokeWidth={isHighlighted ? 2.4 : 1.35}
                  strokeLinecap="round"
                  strokeDasharray="26 154"
                  filter={`url(#${filterId})`}
                  style={{
                    animation: `flowPulse ${
                      isHighlighted ? "1.6s" : "3.2s"
                    } linear infinite`,
                    animationDelay: `${edge.delay}s`,
                  }}
                />
              </g>
            );
          })}
        </Box>
      )}

      {/* Constellation Rows — Larger Circles Utilizing Full Width */}
      <Flex
        direction="column"
        align="center"
        gap={{ base: 9, md: 14 }}
        position="relative"
        zIndex={2}
        w="100%"
      >
        {rows.map((row, rIdx) => {
          const isMiddleRow = rows.length >= 3 && rIdx === 1;
          return (
            <Flex
              key={rIdx}
              justify="space-evenly"
              align="flex-start"
              wrap="nowrap"
              w="100%"
              maxW={isMiddleRow ? "100%" : { base: "100%", lg: "92%" }}
              px={{ base: 1, md: isMiddleRow ? 2 : 8 }}
              gap={{ base: 2, sm: 4, md: 6 }}
            >
              {row.map(({ member, nodeId }) => {
                const isActive = hoveredNode === nodeId;
                const isConnected = connectedSet?.has(nodeId);
                const isDimmed = hoveredNode && !isConnected;

                return (
                  <Flex
                    key={nodeId}
                    ref={(el) => {
                      nodeRefs.current[nodeId] = el;
                    }}
                    direction="column"
                    align="center"
                    w={{ base: "110px", sm: "150px", md: "190px", lg: "215px" }}
                    onMouseEnter={() => setHoveredNode(nodeId)}
                    onMouseLeave={() => setHoveredNode(null)}
                    transition="all 0.25s cubic-bezier(0.22, 1, 0.36, 1)"
                    opacity={isDimmed ? 0.45 : 1}
                    transform={isActive ? "translateY(-4px)" : "none"}
                    className="our-team"
                  >
                    {/* Circular Avatar Node */}
                    <Box
                      ref={(el) => {
                        avatarRefs.current[nodeId] = el;
                      }}
                      className="pic"
                      sx={{
                        "&&&": {
                          w: { base: "92px", sm: "124px", md: "152px", lg: "168px" },
                          h: { base: "92px", sm: "124px", md: "152px", lg: "168px" },
                        },
                      }}
                      borderRadius="full"
                      border="2px solid"
                      borderColor={
                        isActive || isConnected
                          ? "#58CDFF"
                          : "rgba(88, 205, 255, 0.55)"
                      }
                      bg="#0b1224"
                      boxShadow={
                        isActive
                          ? "0 0 28px rgba(88, 205, 255, 0.55), 0 0 10px rgba(255, 255, 255, 0.25)"
                          : isConnected
                          ? "0 0 20px rgba(88, 205, 255, 0.35)"
                          : "0 0 16px rgba(88, 205, 255, 0.16)"
                      }
                      transition="all 0.25s ease"
                      transform={isActive ? "scale(1.07)" : "scale(1)"}
                    >
                      <Image
                        src={member.image}
                        alt={member.name}
                        w="100%"
                        h="100%"
                        objectFit="cover"
                        borderRadius="full"
                      />

                      {/* Social Links Hover Overlay */}
                      <Flex
                        as="ul"
                        className="social-links"
                        align="center"
                        justify="center"
                        gap={2}
                      >
                        {member.url_Facebook && (
                          <li>
                            <Link
                              href={member.url_Facebook}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Icon as={FaFacebook} />
                            </Link>
                          </li>
                        )}
                        {member.url_LinkedIn && (
                          <li>
                            <Link
                              href={member.url_LinkedIn}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Icon as={FaLinkedin} />
                            </Link>
                          </li>
                        )}
                        {member.mobile && (
                          <li>
                            <Link href={`tel:${member.mobile}`}>
                              <Icon as={FaPhoneSquare} />
                            </Link>
                          </li>
                        )}
                      </Flex>
                    </Box>

                    {/* Member Name & Designation */}
                    <Heading
                      as="h3"
                      fontSize={{ base: "xs", sm: "sm", md: "md" }}
                      fontWeight="bold"
                      color="white"
                      mt={3}
                      mb={1}
                      fontFamily="Montserrat"
                      textAlign="center"
                      lineHeight="1.2"
                      noOfLines={2}
                    >
                      {member.name}
                    </Heading>
                    {member.designation && (
                      <Text
                        fontSize={{ base: "10px", md: "xs" }}
                        fontWeight="semibold"
                        px={3}
                        py={0.5}
                        borderRadius="full"
                        bg="rgba(88, 205, 255, 0.12)"
                        color="#58CDFF"
                        border="1px solid rgba(88, 205, 255, 0.28)"
                        textAlign="center"
                        maxW="100%"
                        noOfLines={1}
                      >
                        {member.designation}
                      </Text>
                    )}
                  </Flex>
                );
              })}
            </Flex>
          );
        })}

        {/* Bottom Year Hub Node (e.g. 2027, 2028) */}
        <Box
          ref={hubRef}
          mt={{ base: 2, md: 3 }}
          px={{ base: 8, md: 12 }}
          py={{ base: 2.5, md: 3.5 }}
          borderRadius="2xl"
          bg="linear-gradient(135deg, rgba(14, 24, 48, 0.92) 0%, rgba(8, 13, 28, 0.95) 100%)"
          border="1.5px solid rgba(88, 205, 255, 0.55)"
          animation="hubBreath 3.2s ease-in-out infinite"
          textAlign="center"
          onMouseEnter={() => setHoveredNode("year-hub")}
          onMouseLeave={() => setHoveredNode(null)}
          cursor="default"
          transition="transform 0.25s ease"
          _hover={{ transform: "scale(1.05)" }}
        >
          <Text
            fontSize="10px"
            fontWeight="bold"
            letterSpacing="0.24em"
            color="#58CDFF"
            textTransform="uppercase"
            mb={0.5}
          >
            Batch of
          </Text>
          <Heading
            className="gradient-heading"
            fontSize={{ base: "2xl", md: "3xl" }}
            fontWeight="extrabold"
            fontFamily="Montserrat"
            letterSpacing="wider"
            lineHeight="1"
          >
            {year}
          </Heading>
        </Box>
      </Flex>
    </Box>
  );
};

export default BatchConstellation;
