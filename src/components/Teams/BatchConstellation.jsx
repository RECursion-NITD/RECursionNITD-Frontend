import { useLayoutEffect, useRef, useState } from "react";
import { useBreakpointValue, usePrefersReducedMotion } from "@chakra-ui/react";
import MemberCard from "./MemberCard";
import "./team-network.css";

// Place the year at the centre of a wide network, or at its source on phones.
function arrange(count, columns) {
  const nodes = Array.from({ length: count }, (_, i) => i);
  const rows = [];
  const rowCount = Math.ceil((count + 1) / columns);
  const middle = columns === 5 && count >= 6 ? Math.floor(rowCount / 2) : -1;
  if (middle < 0) rows.push(["hub"]);
  const bands = middle < 0 ? Math.ceil(count / columns) : rowCount;
  for (let i = 0; i < bands; i++) {
    const size = Math.ceil((nodes.length + Number(i <= middle)) / (bands - i));
    const band = nodes.splice(0, size - Number(i === middle));
    if (i === middle) band.splice(Math.ceil(band.length / 2), 0, "hub");
    rows.push(band);
  }
  return rows;
}

// Join neighbours in each band and branch to the nearest portraits above it.
function traceNetwork(root) {
  const bounds = root.getBoundingClientRect();
  const edges = [];
  let previous = [];
  function join(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const bend = (edges.length % 2 ? 1 : -1) * 0.14;
    const x = (a.x + b.x) / 2 - dy * bend;
    const y = (a.y + b.y) / 2 + dx * bend;
    edges.push({
      from: a.id,
      to: b.id,
      path: `M${a.x} ${a.y} Q${x} ${y} ${b.x} ${b.y}`,
    });
  }
  for (const band of root.querySelectorAll(".network-band")) {
    const nodes = Array.from(band.children, (item) => {
      const rect = (
        item.querySelector(".member-card") || item
      ).getBoundingClientRect();
      return {
        id: item.dataset.node,
        x: rect.left - bounds.left + rect.width / 2,
        y: rect.top - bounds.top + rect.height / 2,
      };
    });
    nodes.forEach((node, i) => {
      if (i) join(nodes[i - 1], node);
      const nearest = [...previous].sort(
        (a, b) => Math.abs(node.x - a.x) - Math.abs(node.x - b.x)
      );
      if (nearest.length) join(nearest[0], node);
      if (
        nearest[1] &&
        Math.abs(nearest[1].x - node.x) <
          (bounds.width / nodes.length) * 1.08 &&
        nodes.length > 1
      )
        join(nearest[1], node);
    });
    previous = nodes;
  }
  return edges;
}

export default function BatchConstellation({ year, members }) {
  const columns = useBreakpointValue({ base: 2, sm: 3, md: 4, lg: 5 }) || 2;
  const root = useRef(null);
  const [edges, setEdges] = useState([]);
  const [active, setActive] = useState(null);
  const reduced = usePrefersReducedMotion();
  const rows = arrange(members.length, columns);
  useLayoutEffect(() => {
    const element = root.current;
    const observer = new ResizeObserver(() => setEdges(traceNetwork(element)));
    observer.observe(element);
    element
      .querySelectorAll(".network-band")
      .forEach((band) => observer.observe(band));
    return () => observer.disconnect();
  }, [members, columns]);

  const neighbours = new Set();
  for (const { from, to } of edges) {
    if (from === active) neighbours.add(to);
    if (to === active) neighbours.add(from);
  }
  return (
    <section
      ref={root}
      className="team-network"
      aria-labelledby={`batch-${year}`}
    >
      <svg
        className="network-wires"
        width="100%"
        height="100%"
        aria-hidden="true"
      >
        {edges.map(({ from, to, path }, i) => {
          const lit = from === active || to === active;
          return (
            <g key={from + "-" + to} className={lit ? "is-lit" : undefined}>
              <path d={path} />
              {!reduced && (lit || i % 4 === 0) && (
                <path
                  className="network-pulse"
                  d={path}
                  pathLength="100"
                  style={{ animationDelay: `-${i * 0.37}s` }}
                />
              )}
            </g>
          );
        })}
      </svg>
      {rows.map((row, band) => (
        <ul key={band} className="network-band">
          {row.map((index) =>
            index === "hub" ? (
              <li className="network-hub" data-node="hub" key="hub">
                <h2 id={`batch-${year}`}>
                  Batch of <strong>{year}</strong>
                </h2>
              </li>
            ) : (
              <MemberCard
                key={index}
                member={members[index]}
                index={index}
                open={active === String(index)}
                connected={neighbours.has(String(index))}
                setOpen={(value) =>
                  setActive((current) =>
                    value
                      ? String(index)
                      : current === String(index)
                      ? null
                      : current
                  )
                }
              />
            )
          )}
        </ul>
      ))}
      {!members.length && <p>No members listed for this batch.</p>}
    </section>
  );
}
