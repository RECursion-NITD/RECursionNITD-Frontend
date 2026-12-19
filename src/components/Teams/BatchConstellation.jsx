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
  Avatar,
  Link,
  Text,
  useBreakpointValue,
} from "@chakra-ui/react";
import "./team-network.css";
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

// Distribute the roster evenly to keep row lengths within one member of each other.
const buildRows = (members, columns) => {
  const count = Math.ceil(members.length / columns);
  const rows = [];
  let offset = 0;
  for (let i = 0; i < count; i++) {
    const size = Math.ceil((members.length - offset) / (count - i));
    rows.push(
      members.slice(offset, offset + size).map((member, index) => ({
        member,
        nodeId: `member-${member.id ?? offset + index}`,
      }))
    );
    offset += size;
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

  // 3. Root edges from the year hub down to the first row
  rows[0].forEach((item, idx) => {
    const seed = `${year}-hub-${idx}`;
    edges.push({
      id: `hub-${idx}`,
      from: "year-hub",
      to: item.nodeId,
      kind: "hub",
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
    const middle = (p1.y + p2.y - r2) / 2;
    return `M ${p1.x} ${p1.y} C ${p1.x} ${middle}, ${p2.x} ${middle}, ${p2.x} ${
      p2.y - r2
    }`;
  }

  // Vertical / inter-row: p1 is lower node, p2 is upper node
  const dx = p2.x - p1.x;
  // Depart from upper rim of lower circle (never touches lower text)
  const departSpread =
    Math.abs(dx) < 20 ? (edge.rand - 0.5) * 24 : Math.sign(dx) * 16;
  const sx = p1.x + departSpread;
  const sy = p1.y - r1;

  // Arrive at left or right side rim of upper circle, sweeping OUTSIDE upper's text box
  const side = Math.abs(dx) < 25 ? (edge.rand > 0.5 ? 1 : -1) : -Math.sign(dx);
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
  const columns = useBreakpointValue({ base: 2, sm: 3, lg: 4 }) || 2;
  const containerRef = useRef(null);
  const avatarRefs = useRef({});
  const nodeRefs = useRef({});
  const hubRef = useRef(null);
  const [coords, setCoords] = useState({ nodes: {}, width: 0, height: 0 });
  const [hoveredNode, setHoveredNode] = useState(null);

  const rows = useMemo(
    () => buildRows(members || [], columns),
    [members, columns]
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
        y: hr.bottom - cRect.top,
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
  }, [rows, columns, measurePositions]);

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

  return (
    <Box
      as="section"
      aria-labelledby={`batch-${year}`}
      className="team-network"
      ref={containerRef}
    >
      <header className="team-network-hub" ref={hubRef}>
        <Heading as="h2" size="lg" id={`batch-${year}`}>
          Batch of {year}
        </Heading>
        <Text>
          {members.length} {members.length === 1 ? "member" : "members"}
        </Text>
      </header>
      {coords.width > 0 && (
        <svg
          className="team-network-lines"
          width="100%"
          height="100%"
          aria-hidden="true"
        >
          {edges.map((edge) => {
            const path = getTextSafeOrganicPath(
              coords.nodes[edge.from],
              coords.nodes[edge.to],
              edge
            );
            if (!path) return null;
            const highlighted =
              hoveredNode &&
              (edge.from === hoveredNode || edge.to === hoveredNode);
            return (
              <path
                key={edge.id}
                d={path}
                className={highlighted ? "highlighted" : undefined}
              />
            );
          })}
        </svg>
      )}
      {rows.map((row) => (
        <div key={row[0].nodeId} className="team-network-row">
          {row.map(({ member, nodeId }) => (
            <article
              key={nodeId}
              className="team-network-member"
              data-connected={connectedSet?.has(nodeId) || undefined}
              ref={(el) => {
                nodeRefs.current[nodeId] = el;
              }}
              onMouseEnter={() => setHoveredNode(nodeId)}
              onMouseLeave={() => setHoveredNode(null)}
              onFocus={() => setHoveredNode(nodeId)}
              onBlur={() => setHoveredNode(null)}
            >
              <div
                className="team-network-portrait"
                ref={(el) => {
                  avatarRefs.current[nodeId] = el;
                }}
              >
                <Avatar
                  name={member.name}
                  src={member.image}
                  width="100%"
                  height="100%"
                  bg="#20394c"
                  color="#d6f1ff"
                  size="xl"
                />
              </div>
              <h3>{member.name}</h3>
              {member.designation && <p>{member.designation}</p>}
              <Flex justify="center" wrap="wrap">
                {member.url_LinkedIn && (
                  <Link
                    href={member.url_LinkedIn}
                    isExternal
                    aria-label={`${member.name} on LinkedIn`}
                  >
                    <Icon as={FaLinkedin} />
                  </Link>
                )}
                {member.url_Facebook && (
                  <Link
                    href={member.url_Facebook}
                    isExternal
                    aria-label={`${member.name} on Facebook`}
                  >
                    <Icon as={FaFacebook} />
                  </Link>
                )}
                {member.mobile && (
                  <Link
                    href={`tel:${member.mobile}`}
                    aria-label={`Call ${member.name}`}
                  >
                    <Icon as={FaPhoneSquare} />
                  </Link>
                )}
              </Flex>
            </article>
          ))}
        </div>
      ))}
    </Box>
  );
};

export default BatchConstellation;
