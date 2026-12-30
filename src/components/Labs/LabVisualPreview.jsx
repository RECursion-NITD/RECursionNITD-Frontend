import React from "react";

const frameStyle = {
  background:
    "linear-gradient(135deg, rgba(11, 22, 39, 0.96) 0%, rgba(8, 15, 30, 0.92) 100%)",
  borderBottom: "1px solid rgba(49, 66, 88, 0.75)",
};

function SqlJoinsPreview() {
  return (
    <svg
      viewBox="0 0 360 112"
      className="w-full h-full"
      aria-label="Relational diagram connecting customers, orders, and products tables"
    >
      <defs>
        <pattern
          id="grid-sql1"
          width="18"
          height="18"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 18 0 L 0 0 0 18"
            fill="none"
            stroke="rgba(88,205,255,0.06)"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="360" height="112" fill="url(#grid-sql1)" />

      {/* Relationship lines */}
      <path
        d="M 106 36 C 122 36, 122 56, 138 56"
        fill="none"
        stroke="#58CDFF"
        strokeWidth="1.6"
        strokeDasharray="3 2"
      />
      <path
        d="M 222 56 C 238 56, 238 76, 254 76"
        fill="none"
        stroke="#58CDFF"
        strokeWidth="1.6"
        strokeDasharray="3 2"
      />
      <circle cx="138" cy="56" r="3" fill="#58CDFF" />
      <circle cx="222" cy="56" r="3" fill="#58CDFF" />

      {/* customers table */}
      <rect
        x="16"
        y="12"
        width="90"
        height="52"
        rx="7"
        fill="#0f1f36"
        stroke="#38BDF8"
        strokeWidth="1.2"
      />
      <rect x="16" y="12" width="90" height="16" rx="7" fill="#173854" />
      <text x="24" y="23" fill="#7DD9FF" fontSize="9" fontWeight="700">
        customers
      </text>
      <text x="24" y="40" fill="#cbd5e1" fontSize="8" fontFamily="monospace">
        id · name · tier
      </text>
      <text x="24" y="54" fill="#94a3b8" fontSize="7.5" fontFamily="monospace">
        city (5 rows)
      </text>

      {/* orders table */}
      <rect
        x="138"
        y="32"
        width="84"
        height="48"
        rx="7"
        fill="#132945"
        stroke="#58CDFF"
        strokeWidth="1.5"
      />
      <rect x="138" y="32" width="84" height="16" rx="7" fill="#1e4970" />
      <text x="147" y="43" fill="#e0f7ff" fontSize="9" fontWeight="700">
        orders
      </text>
      <text x="147" y="58" fill="#cbd5e1" fontSize="7.5" fontFamily="monospace">
        customer_id
      </text>
      <text x="147" y="70" fill="#cbd5e1" fontSize="7.5" fontFamily="monospace">
        product_id · qty
      </text>

      {/* products table */}
      <rect
        x="254"
        y="46"
        width="90"
        height="52"
        rx="7"
        fill="#0f1f36"
        stroke="#38BDF8"
        strokeWidth="1.2"
      />
      <rect x="254" y="46" width="90" height="16" rx="7" fill="#173854" />
      <text x="262" y="57" fill="#7DD9FF" fontSize="9" fontWeight="700">
        products
      </text>
      <text x="262" y="74" fill="#cbd5e1" fontSize="8" fontFamily="monospace">
        category · price
      </text>
      <text x="262" y="88" fill="#94a3b8" fontSize="7.5" fontFamily="monospace">
        id (4 rows)
      </text>

      {/* Query pill */}
      <rect
        x="16"
        y="78"
        width="110"
        height="20"
        rx="5"
        fill="rgba(88,205,255,0.12)"
        stroke="rgba(88,205,255,0.32)"
      />
      <text x="24" y="91" fill="#7DD9FF" fontSize="8" fontFamily="monospace">
        JOIN · GROUP · HAVING
      </text>
    </svg>
  );
}

function SqlWindowIndexPreview() {
  return (
    <svg
      viewBox="0 0 360 112"
      className="w-full h-full"
      aria-label="SQL window ranking bars and B+ tree index speedup comparison"
    >
      {/* Left card: Window ranking */}
      <rect
        x="16"
        y="14"
        width="158"
        height="84"
        rx="8"
        fill="#0f1f36"
        stroke="#314258"
      />
      <text x="26" y="30" fill="#7DD9FF" fontSize="8.5" fontWeight="700">
        DENSE_RANK() OVER
      </text>
      {[
        { y: 40, w: 112, label: "#1", color: "#58CDFF" },
        { y: 57, w: 86, label: "#2", color: "#34D399" },
        { y: 74, w: 86, label: "#2", color: "#34D399" },
      ].map((bar, idx) => (
        <g key={idx}>
          <text
            x="26"
            y={bar.y + 9}
            fill="#94a3b8"
            fontSize="8"
            fontFamily="monospace"
          >
            {bar.label}
          </text>
          <rect
            x="44"
            y={bar.y}
            width={bar.w}
            height="11"
            rx="3"
            fill={bar.color}
            fillOpacity="0.28"
            stroke={bar.color}
            strokeWidth="0.9"
          />
        </g>
      ))}

      {/* Right card: Index plan */}
      <rect
        x="186"
        y="14"
        width="158"
        height="84"
        rx="8"
        fill="#0f1f36"
        stroke="#314258"
      />
      <text x="196" y="30" fill="#FDBA74" fontSize="8.5" fontWeight="700">
        EXPLAIN QUERY PLAN
      </text>
      <rect
        x="196"
        y="40"
        width="138"
        height="20"
        rx="4"
        fill="rgba(248,113,113,0.14)"
        stroke="rgba(248,113,113,0.35)"
      />
      <text
        x="204"
        y="53"
        fill="#FCA5A5"
        fontSize="8"
        fontFamily="monospace"
      >
        SCAN audit_logs (O(N))
      </text>
      <text x="260" y="69" fill="#94a3b8" fontSize="8">
        ↓
      </text>
      <rect
        x="196"
        y="71"
        width="138"
        height="20"
        rx="4"
        fill="rgba(52,211,153,0.14)"
        stroke="rgba(52,211,153,0.38)"
      />
      <text
        x="204"
        y="84"
        fill="#6EE7B7"
        fontSize="8"
        fontFamily="monospace"
      >
        SEARCH INDEX (O(log N))
      </text>
    </svg>
  );
}

function GitGraphPreview() {
  return (
    <svg
      viewBox="0 0 360 112"
      className="w-full h-full"
      aria-label="Git branch and merge commit graph diagram"
    >
      {/* Main branch line */}
      <line
        x1="54"
        y1="38"
        x2="316"
        y2="38"
        stroke="#58CDFF"
        strokeWidth="2.4"
      />
      {/* Feature branch curve */}
      <path
        d="M 118 38 C 140 38, 134 76, 158 76 L 222 76 C 248 76, 248 38, 270 38"
        fill="none"
        stroke="#C084FC"
        strokeWidth="2.2"
      />

      {/* Branch labels */}
      <rect
        x="14"
        y="30"
        width="40"
        height="16"
        rx="4"
        fill="rgba(88,205,255,0.16)"
        stroke="rgba(88,205,255,0.4)"
      />
      <text x="23" y="41" fill="#7DD9FF" fontSize="8" fontFamily="monospace">
        main
      </text>
      <rect
        x="148"
        y="86"
        width="82"
        height="16"
        rx="4"
        fill="rgba(192,132,252,0.16)"
        stroke="rgba(192,132,252,0.4)"
      />
      <text x="157" y="97" fill="#D8B4FE" fontSize="8" fontFamily="monospace">
        feature/auth
      </text>

      {/* Commits on main */}
      {[
        { x: 76, label: "init" },
        { x: 118, label: "base" },
        { x: 270, label: "merge" },
        { x: 316, label: "log" },
      ].map((c) => (
        <g key={c.label}>
          <circle
            cx={c.x}
            cy="38"
            r="7"
            fill="#0b1627"
            stroke="#58CDFF"
            strokeWidth="2.4"
          />
          <text
            x={c.x}
            y="22"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="7.5"
            fontFamily="monospace"
          >
            {c.label}
          </text>
        </g>
      ))}

      {/* Commits on feature/auth */}
      {[
        { x: 168, label: "auth.py" },
        { x: 214, label: "commit" },
      ].map((c) => (
        <g key={c.label}>
          <circle
            cx={c.x}
            cy="76"
            r="6.5"
            fill="#0b1627"
            stroke="#C084FC"
            strokeWidth="2.2"
          />
          <text
            x={c.x}
            y="63"
            textAnchor="middle"
            fill="#e9d5ff"
            fontSize="7.5"
            fontFamily="monospace"
          >
            {c.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function LinuxOsPreview() {
  return (
    <svg
      viewBox="0 0 360 112"
      className="w-full h-full"
      aria-label="Linux terminal pipeline and runaway process triage preview"
    >
      <rect
        x="16"
        y="12"
        width="328"
        height="88"
        rx="8"
        fill="#070c18"
        stroke="#314258"
      />
      {/* Window dots */}
      <circle cx="30" cy="24" r="3" fill="#f87171" />
      <circle cx="40" cy="24" r="3" fill="#fbbf24" />
      <circle cx="50" cy="24" r="3" fill="#34d399" />
      <text
        x="66"
        y="27"
        fill="#64748b"
        fontSize="8"
        fontFamily="monospace"
      >
        coder@recursion:~/server
      </text>
      <line x1="16" y1="34" x2="344" y2="34" stroke="#1e293b" />

      <text x="26" y="51" fill="#34D399" fontSize="8.5" fontFamily="monospace">
        $ grep 500 access.log | wc -l
      </text>
      <text x="280" y="51" fill="#58CDFF" fontSize="8.5" fontFamily="monospace">
        → 3
      </text>

      <text x="26" y="69" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">
        $ chmod 755 deploy.sh
      </text>
      <rect
        x="248"
        y="59"
        width="84"
        height="14"
        rx="4"
        fill="rgba(52,211,153,0.14)"
        stroke="rgba(52,211,153,0.35)"
      />
      <text x="256" y="69" fill="#6EE7B7" fontSize="7.5" fontFamily="monospace">
        -rwxr-xr-x
      </text>

      <text x="26" y="88" fill="#cbd5e1" fontSize="8.5" fontFamily="monospace">
        $ kill -9 899
      </text>
      <rect
        x="182"
        y="78"
        width="150"
        height="14"
        rx="4"
        fill="rgba(248,113,113,0.14)"
        stroke="rgba(248,113,113,0.35)"
      />
      <text x="190" y="88" fill="#FCA5A5" fontSize="7.5" fontFamily="monospace">
        CPU 98.7% runaway_worker
      </text>
    </svg>
  );
}

function NetworkingPreview() {
  return (
    <svg
      viewBox="0 0 360 112"
      className="w-full h-full"
      aria-label="Networking trace flow across DNS, TCP socket, and HTTP health check"
    >
      {/* Connector arrows */}
      <line
        x1="112"
        y1="56"
        x2="132"
        y2="56"
        stroke="#58CDFF"
        strokeWidth="1.8"
      />
      <polygon points="132,52 139,56 132,60" fill="#58CDFF" />
      <line
        x1="224"
        y1="56"
        x2="244"
        y2="56"
        stroke="#34D399"
        strokeWidth="1.8"
      />
      <polygon points="244,52 251,56 244,60" fill="#34D399" />

      {/* Node 1: DNS */}
      <rect
        x="16"
        y="22"
        width="96"
        height="68"
        rx="8"
        fill="#0f1f36"
        stroke="#38BDF8"
        strokeWidth="1.2"
      />
      <text x="26" y="39" fill="#7DD9FF" fontSize="8.5" fontWeight="700">
        L7 · DNS
      </text>
      <text x="26" y="56" fill="#cbd5e1" fontSize="8" fontFamily="monospace">
        dig NS / CNAME
      </text>
      <text x="26" y="72" fill="#64748b" fontSize="7.5" fontFamily="monospace">
        recursionnitd.in
      </text>

      {/* Node 2: TCP */}
      <rect
        x="139"
        y="22"
        width="85"
        height="68"
        rx="8"
        fill="#0f1f36"
        stroke="#A78BFA"
        strokeWidth="1.2"
      />
      <text x="149" y="39" fill="#C4B5FD" fontSize="8.5" fontWeight="700">
        L4 · TCP
      </text>
      <text x="149" y="56" fill="#cbd5e1" fontSize="8" fontFamily="monospace">
        ss -tulnp
      </text>
      <text x="149" y="72" fill="#64748b" fontSize="7.5" fontFamily="monospace">
        :443 :8000 :6379
      </text>

      {/* Node 3: HTTP */}
      <rect
        x="251"
        y="22"
        width="93"
        height="68"
        rx="8"
        fill="#0f1f36"
        stroke="#34D399"
        strokeWidth="1.2"
      />
      <text x="261" y="39" fill="#6EE7B7" fontSize="8.5" fontWeight="700">
        HTTP · CORS
      </text>
      <text x="261" y="56" fill="#cbd5e1" fontSize="8" fontFamily="monospace">
        curl -i /health
      </text>
      <text x="261" y="72" fill="#34D399" fontSize="7.5" fontFamily="monospace">
        200 OK · redis
      </text>
    </svg>
  );
}

export default function LabVisualPreview({ lab }) {
  const slug = lab?.slug || "";
  const isSql = lab?.lab_type === "sql";

  let diagram = null;
  if (slug === "dbms-sql-joins-aggregations") {
    diagram = <SqlJoinsPreview />;
  } else if (slug === "dbms-sql-window-indexing") {
    diagram = <SqlWindowIndexPreview />;
  } else if (slug === "git-branching-merging-undo") {
    diagram = <GitGraphPreview />;
  } else if (slug === "os-linux-processes-pipes") {
    diagram = <LinuxOsPreview />;
  } else if (slug === "cn-networking-http-dns-debug") {
    diagram = <NetworkingPreview />;
  } else if (isSql) {
    diagram = <SqlJoinsPreview />;
  } else if (lab?.category === "Computer Networks") {
    diagram = <NetworkingPreview />;
  } else if (lab?.category === "Git & Dev Tools") {
    diagram = <GitGraphPreview />;
  } else {
    diagram = <LinuxOsPreview />;
  }

  return (
    <div
      className="w-full h-[112px] overflow-hidden select-none"
      style={frameStyle}
    >
      {diagram}
    </div>
  );
}
