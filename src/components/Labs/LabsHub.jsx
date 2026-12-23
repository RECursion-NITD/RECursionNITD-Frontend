import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  TbArrowRight,
  TbBook2,
  TbChevronDown,
  TbCircleCheckFilled,
  TbClock,
  TbDatabase,
  TbFlask,
  TbLayoutGrid,
  TbRoute,
  TbSearch,
  TbTerminal2,
  TbX,
} from "react-icons/tb";
import { listLabs } from "../../api/labs";
import LevelBadge from "../GetStarted/LevelBadge";
import Loader from "../Loader";
import LabVisualPreview from "./LabVisualPreview";
import roadmap from "../GetStarted/Roadmap.module.css";
import styles from "./LabsRoadmap.module.css";

const TRACKS = [
  { id: "All", label: "All labs" },
  { id: "DBMS & SQL", label: "DBMS & SQL" },
  { id: "Operating Systems", label: "OS" },
  { id: "Computer Networks", label: "Networks" },
  { id: "Git & Dev Tools", label: "Git" },
];

const count = (n, noun) => `${n} ${noun}${n === 1 ? "" : "s"}`;

function difficultyClass(diff) {
  if (diff === "Beginner") return styles.pillEasy;
  if (diff === "Intermediate") return styles.pillMed;
  if (diff === "Advanced") return styles.pillHard;
  return "";
}

function LabNodeCard({ lab, isGrid = false }) {
  const total = lab.tasks_count || 0;
  const done = lab.completed_tasks_count || 0;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const isSql = lab.lab_type === "sql";

  return (
    <article className={isGrid ? styles.gridCard : styles.labCard}>
      <LabVisualPreview lab={lab} />

      <div className={styles.cardBody}>
        <div>
          <div className={styles.metaRow}>
            <div className={styles.pills}>
              <span
                className={`${styles.pill} ${
                  isSql ? styles.pillSql : styles.pillTerm
                }`}
              >
                {isSql ? <TbDatabase size={12} /> : <TbTerminal2 size={12} />}
                {isSql ? "SQL Sandbox" : "Terminal"}
              </span>
              <span className={`${styles.pill} ${difficultyClass(lab.difficulty)}`}>
                {lab.difficulty}
              </span>
            </div>
            <span className={styles.duration}>
              <TbClock size={14} /> ~{lab.estimated_minutes} min
            </span>
          </div>

          <div className={styles.titleRow}>
            <h3 className={styles.cardTitle}>{lab.title}</h3>
            {lab.is_completed && (
              <TbCircleCheckFilled
                color="#34D399"
                size={20}
                style={{ flexShrink: 0, marginTop: "2px" }}
                title="Completed"
              />
            )}
          </div>

          <p className={styles.cardSummary}>{lab.summary}</p>

          {lab.subtopic_id && (
            <Link
              to={`/get_started/${lab.subtopic_id}`}
              className={styles.lessonLink}
              title={`Read connected lesson: ${lab.subtopic_name || ""}`}
            >
              <TbBook2 size={13} />
              <span>
                {lab.level_number != null ? `L${lab.level_number}` : "Core"}
                {lab.subtopic_name ? ` · ${lab.subtopic_name}` : ""}
              </span>
            </Link>
          )}
        </div>

        <div className={styles.cardFooterWrap}>
          <div className={styles.progressHeader}>
            <span>
              {done} / {count(total, "task")} passed
            </span>
            <strong>{pct}%</strong>
          </div>

          <div className={styles.taskTicks} aria-hidden="true">
            {Array.from({ length: Math.max(total, 1) }).map((_, idx) => (
              <i key={idx} data-done={idx < done} />
            ))}
          </div>

          <div className={styles.cardFooter}>
            {lab.subtopic_id ? (
              <Link
                to={`/get_started/${lab.subtopic_id}`}
                className={styles.conceptBtn}
              >
                <TbBook2 size={15} /> Read Guide
              </Link>
            ) : (
              <span />
            )}

            <Link
              to={`/labs/${lab.slug}`}
              className={`${styles.launchBtn} ${
                lab.is_completed ? styles.launchBtnOutline : ""
              }`}
            >
              {lab.is_completed
                ? "Review Lab"
                : done > 0
                ? "Continue"
                : "Launch Lab"}
              <TbArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

function LabLevel({ group }) {
  const tasksTotal = group.labs.reduce(
    (sum, lb) => sum + (lb.tasks_count || 0),
    0
  );
  const tasksDone = group.labs.reduce(
    (sum, lb) => sum + (lb.completed_tasks_count || 0),
    0
  );
  const finished = tasksTotal > 0 && tasksDone === tasksTotal;
  const pct = tasksTotal > 0 ? Math.floor((tasksDone * 100) / tasksTotal) : 0;

  const badgeNumber = group.levelNumber != null ? group.levelNumber : 11;
  const colorIdx = badgeNumber % 4;

  // Group into rows of up to 2 cards so SVG previews stay spacious and crisp.
  const rows = [];
  for (let i = 0; i < group.labs.length; i += 2) {
    rows.push(group.labs.slice(i, i + 2));
  }

  return (
    <li
      className={roadmap.level}
      data-color={colorIdx}
      data-finished={finished}
    >
      <div
        className={roadmap.milestone}
        id={`lab-level-${group.key}`}
        tabIndex={-1}
      >
        <h2>
          <span>
            {group.levelNumber != null
              ? `Level ${group.levelNumber}`
              : "CS Core"}
          </span>
          {group.title}
        </h2>
        <LevelBadge number={badgeNumber} finished={finished} />
        <div className={roadmap.meter}>
          <div>
            <span>
              {tasksDone} / {count(tasksTotal, "task")}
            </span>
            <strong>{pct}%</strong>
          </div>
          {tasksTotal > 0 && (
            <progress
              aria-label={`${group.title} lab progress`}
              value={tasksDone}
              max={tasksTotal}
            />
          )}
        </div>
      </div>

      {rows.map((row) => (
        <ul className={roadmap.branches} key={row[0].id}>
          {row.map((lab) => (
            <li
              key={lab.id}
              className={`${roadmap.branch} ${styles.labBranch} ${
                row.length === 1 ? styles.labBranchSingle : ""
              }`}
              data-finished={lab.is_completed}
            >
              <LabNodeCard lab={lab} />
            </li>
          ))}
        </ul>
      ))}
    </li>
  );
}

function jumpToLevel(event) {
  const el = document.getElementById(event.target.value);
  el?.focus({ preventScroll: true });
  el?.scrollIntoView({
    block: "start",
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}

export default function LabsHub() {
  const [labs, setLabs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeType, setActiveType] = useState("all");
  const [viewMode, setViewMode] = useState("roadmap");
  const [searchQuery, setSearchQuery] = useState("");
  const searchInput = useRef(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    listLabs()
      .then((data) => {
        if (!mounted) return;
        setLabs(Array.isArray(data?.results) ? data.results : []);
        setErrorMsg("");
      })
      .catch(() => {
        if (!mounted) return;
        setErrorMsg("Unable to load interactive CS labs right now.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  function clearSearch() {
    setSearchQuery("");
    searchInput.current?.focus();
  }

  const filteredLabs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return labs.filter((lab) => {
      if (activeCategory !== "All" && lab.category !== activeCategory) {
        return false;
      }
      if (activeType !== "all" && lab.lab_type !== activeType) {
        return false;
      }
      if (q) {
        const hay = `${lab.title} ${lab.summary} ${lab.category} ${
          lab.topic_title || ""
        } ${lab.subtopic_name || ""} ${lab.level_title || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [labs, activeCategory, activeType, searchQuery]);

  const groups = useMemo(() => {
    const map = new Map();
    for (const lab of filteredLabs) {
      const key =
        lab.level_number != null
          ? String(lab.level_number)
          : lab.category || "core";
      if (!map.has(key)) {
        map.set(key, {
          key,
          levelNumber: lab.level_number,
          title: lab.level_title || lab.category,
          labs: [],
        });
      }
      map.get(key).labs.push(lab);
    }
    return Array.from(map.values()).sort(
      (a, b) => (a.levelNumber ?? 99) - (b.levelNumber ?? 99)
    );
  }, [filteredLabs]);

  const stats = useMemo(() => {
    const totalLabs = labs.length;
    const completedLabs = labs.filter((l) => l.is_completed).length;
    const totalTasks = labs.reduce((acc, l) => acc + (l.tasks_count || 0), 0);
    const doneTasks = labs.reduce(
      (acc, l) => acc + (l.completed_tasks_count || 0),
      0
    );
    return { totalLabs, completedLabs, totalTasks, doneTasks };
  }, [labs]);

  const nextLab =
    filteredLabs.find((lb) => !lb.is_completed) || filteredLabs[0] || null;

  if (loading) {
    return <Loader />;
  }

  return (
    <main className={roadmap.roadmap}>
      {/* Header matching Getting Started */}
      <header className={roadmap.header}>
        <div>
          <h1>CS Labs Roadmap</h1>
          <p className={roadmap.totals}>
            {count(stats.totalLabs, "lab")} ·{" "}
            {count(stats.totalTasks, "guided task")} · {stats.doneTasks} /{" "}
            {stats.totalTasks} passed
          </p>
        </div>

        <nav aria-label="Labs quick actions">
          <Link to="/get_started">
            <TbBook2 aria-hidden />
            Getting Started
          </Link>
          <Link to="/practice">
            <TbFlask aria-hidden />
            Practice Arena
          </Link>
          {nextLab && (
            <Link to={`/labs/${nextLab.slug}`} className={roadmap.start}>
              {stats.doneTasks > 0 ? "Continue Lab" : "Start Lab"}
              <TbArrowRight aria-hidden />
            </Link>
          )}
        </nav>
      </header>

      {/* Toolbar matching Getting Started */}
      <div className={roadmap.toolbar}>
        <div
          className={roadmap.tracks}
          role="group"
          aria-label="Filter labs by subject"
        >
          {TRACKS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={activeCategory === t.id}
              onClick={() => setActiveCategory(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {viewMode === "roadmap" && groups.length > 0 && (
          <div className={roadmap.jump}>
            <span>Jump to level</span>
            <TbChevronDown aria-hidden />
            <select
              aria-label="Jump to level"
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) jumpToLevel(e);
              }}
            >
              <option value="" disabled>
                Choose a level
              </option>
              {groups.map((g) => (
                <option key={g.key} value={`lab-level-${g.key}`}>
                  {g.levelNumber != null
                    ? `Level ${g.levelNumber}: ${g.title}`
                    : g.title}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className={styles.viewSwitch} role="group" aria-label="View mode">
          <button
            type="button"
            aria-pressed={viewMode === "roadmap"}
            onClick={() => setViewMode("roadmap")}
          >
            <TbRoute size={15} /> Tree
          </button>
          <button
            type="button"
            aria-pressed={viewMode === "grid"}
            onClick={() => setViewMode("grid")}
          >
            <TbLayoutGrid size={15} /> Grid
          </button>
        </div>

        <label className={roadmap.search}>
          <TbSearch aria-hidden />
          <input
            ref={searchInput}
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search labs..."
            aria-label="Search labs"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={clearSearch}
            >
              <TbX aria-hidden />
            </button>
          )}
        </label>
      </div>

      {/* Summary line matching Getting Started */}
      <div className={roadmap.summary}>
        <TbFlask aria-hidden />
        <strong>
          {count(filteredLabs.length, "interactive lab")}
          {activeType !== "all" ? ` (${activeType.toUpperCase()})` : ""}
        </strong>
        <button
          type="button"
          onClick={() =>
            setActiveType((prev) =>
              prev === "all" ? "sql" : prev === "sql" ? "terminal" : "all"
            )
          }
        >
          Env: {activeType === "all" ? "All" : activeType.toUpperCase()}
        </button>
        <span>
          Click a lesson pill to read the concept, then launch its sandbox
        </span>
      </div>

      {errorMsg && <div className={styles.emptyBox}>{errorMsg}</div>}

      {!errorMsg && filteredLabs.length === 0 ? (
        <div className={styles.emptyBox}>
          No interactive labs match your current filter.{" "}
          <button
            type="button"
            className={roadmap.finish}
            onClick={() => {
              setActiveCategory("All");
              setActiveType("all");
              clearSearch();
            }}
          >
            Reset filters
          </button>
        </div>
      ) : viewMode === "roadmap" ? (
        <ol className={roadmap.tree}>
          {groups.map((group) => (
            <LabLevel key={group.key} group={group} />
          ))}
        </ol>
      ) : (
        <div className={styles.gridWrap}>
          {filteredLabs.map((lab) => (
            <LabNodeCard key={lab.id} lab={lab} isGrid />
          ))}
        </div>
      )}

      <div className={styles.footerCta}>
        <Link to="/get_started" className={roadmap.finish}>
          <TbBook2 aria-hidden />
          Explore full Getting Started Curriculum
          <TbArrowRight aria-hidden />
        </Link>
      </div>
    </main>
  );
}
