import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  TbArrowRight,
  TbArrowsSort,
  TbBinary,
  TbBinaryTree,
  TbBox,
  TbBraces,
  TbChevronDown,
  TbCheck,
  TbCircleCheckFilled,
  TbChevronRight,
  TbCode,
  TbCpu,
  TbDatabase,
  TbFlag,
  TbFlask,
  TbGitBranch,
  TbHash,
  TbHierarchy,
  TbMathFunction,
  TbMathSymbols,
  TbNetwork,
  TbRoute,
  TbSearch,
  TbStack,
  TbTerminal2,
  TbWorld,
  TbX,
} from "react-icons/tb";
import { getContents } from "../../api/getStarted";
import LevelBadge from "./LevelBadge";
import { useProgress } from "./LessonProgress";
import Loader from "../Loader";
import styles from "./Roadmap.module.css";

const tracks = [
  { id: "all", label: "All tracks" },
  { id: "dsa", label: "DSA & CP" },
  { id: "core", label: "CS Core & SWE" },
];

const topicIcons = [
  [/c\+\+|programming/i, TbCode],
  [/math/i, TbMathFunction],
  [/number|hash/i, TbHash],
  [/bitwise/i, TbBinary],
  [/search/i, TbSearch],
  [/sort/i, TbArrowsSort],
  [/structures|memory/i, TbStack],
  [/stl|string/i, TbBraces],
  [/exponent|geometr/i, TbMathSymbols],
  [/tree/i, TbBinaryTree],
  [/graph|disjoint/i, TbNetwork],
  [/recursion/i, TbGitBranch],
  [/process/i, TbCpu],
  [/sql|relational/i, TbDatabase],
  [/protocol/i, TbWorld],
  [/design/i, TbHierarchy],
];

const count = (n, noun) => `${n} ${noun}${n === 1 ? "" : "s"}`;
const lessonUrl = (id) => `/get_started/${id}`;

function filterLevels(levels, query) {
  if (!query) return levels;

  return levels
    .map((level) => ({
      ...level,
      allTopics: level.topic,
      topic: (level.topic ?? [])
        .map((topic) => ({
          ...topic,
          allLessons: topic.subtopic,
          subtopic: (topic.subtopic ?? []).filter((lesson) =>
            `${level.Level_title} ${topic.Topic_title} ${lesson.sub_topic}`
              .toLowerCase()
              .includes(query)
          ),
        }))
        .filter((topic) => topic.subtopic.length),
    }))
    .filter((level) => level.topic.length);
}

function Topic({ topic, searching }) {
  const { completed, pending, toggle } = useProgress();
  const lessons = topic.subtopic ?? [];
  const all = topic.allLessons ?? lessons;
  const done = all.filter((lesson) => completed?.has(lesson.id)).length;
  const finished = done > 0 && done === all.length;
  const Icon = finished
    ? TbCircleCheckFilled
    : topicIcons.find(([pattern]) => pattern.test(topic.Topic_title))?.[1] ??
      TbBox;

  return (
    <li className={styles.branch} data-finished={finished}>
      <details className={styles.topic} open={searching}>
        <summary>
          <Icon className={styles.symbol} aria-hidden />
          <span>
            <strong>{topic.Topic_title}</strong>
            <small>
              {completed
                ? `${done} / ${count(all.length, "lesson")}`
                : count(all.length, "lesson")}
            </small>
          </span>
          <TbChevronDown className={styles.chevron} aria-hidden />
          <span className={styles.segments} aria-hidden>
            {all.map((lesson) => (
              <i key={lesson.id} data-done={completed?.has(lesson.id)} />
            ))}
          </span>
        </summary>
        {lessons.length ? (
          <ol className={styles.lessons}>
            {lessons.map((lesson) => (
              <li key={lesson.id}>
                <label
                  title={
                    completed?.has(lesson.id)
                      ? "Mark incomplete"
                      : "Mark complete"
                  }
                >
                  <input
                    type="checkbox"
                    aria-label={`Completed: ${lesson.sub_topic}`}
                    checked={!!completed?.has(lesson.id)}
                    disabled={!completed || pending.has(lesson.id)}
                    onChange={() => toggle(lesson.id)}
                  />
                  <TbCheck aria-hidden />
                </label>
                <Link to={lessonUrl(lesson.id)}>
                  <span>{lesson.sub_topic}</span>
                  {(lesson.problem_count > 0 || lesson.lab_count > 0) && (
                    <small>
                      {[
                        lesson.problem_count > 0 &&
                          count(lesson.problem_count, "problem"),
                        lesson.lab_count > 0 && count(lesson.lab_count, "lab"),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </small>
                  )}
                  <TbChevronRight aria-hidden />
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p>No lessons available yet.</p>
        )}
      </details>
    </li>
  );
}

function Level({ level, searching }) {
  const { completed } = useProgress();
  const topics = level.topic ?? [];
  const lessons = (level.allTopics ?? topics).flatMap(
    (topic) => topic.subtopic ?? []
  );
  const done = lessons.filter((lesson) => completed?.has(lesson.id)).length;
  const finished = done > 0 && done === lessons.length;
  const percent = lessons.length
    ? Math.floor((done * 100) / lessons.length)
    : 0;
  // Limit each fork to four branches, even if a level grows.
  const rows = [];
  for (let i = 0; i < topics.length; i += 4) {
    rows.push(topics.slice(i, i + 4));
  }
  return (
    <li
      className={styles.level}
      data-color={level.Number % 4}
      data-finished={finished}
    >
      <div
        className={styles.milestone}
        id={`level-${level.Number}`}
        tabIndex={-1}
      >
        <h2>
          <span>Level {level.Number}</span>
          {level.Level_title}
        </h2>
        <LevelBadge number={level.Number} finished={finished} />
        <div className={styles.meter}>
          <div>
            <span>
              {completed
                ? `${done} / ${count(lessons.length, "lesson")}`
                : count(lessons.length, "lesson")}
            </span>
            {completed && <strong>{percent}%</strong>}
          </div>
          {completed && lessons.length > 0 && (
            <progress
              aria-label={`Level ${level.Number} progress`}
              value={done}
              max={lessons.length}
            />
          )}
        </div>
      </div>
      {rows.map((row) => (
        <ul className={styles.branches} key={row[0].id}>
          {row.map((topic) => (
            <Topic key={topic.id} topic={topic} searching={searching} />
          ))}
        </ul>
      ))}
      {!topics.length && (
        <p className={styles.message}>No topics available yet.</p>
      )}
    </li>
  );
}

function jumpToLevel(event) {
  const heading = document.getElementById(event.target.value);
  heading?.focus({ preventScroll: true });
  heading?.scrollIntoView({
    block: "start",
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
  });
}

function Roadmap({ contents }) {
  const { completed, failed, retry, signedIn } = useProgress();
  const [track, setTrack] = useState("all");
  const [search, setSearch] = useState("");
  const searchInput = useRef(null);
  const query = search.trim().toLowerCase();

  function clearSearch() {
    setSearch("");
    searchInput.current?.focus();
  }

  const levels = contents.filter((level) => {
    if (track === "dsa") return level.Number < 11;
    if (track === "core") return level.Number >= 11;
    return true;
  });
  const trackLessons = levels.flatMap((level) =>
    (level.topic ?? []).flatMap((topic) => topic.subtopic ?? [])
  );
  const totalDone = trackLessons.filter((lesson) =>
    completed?.has(lesson.id)
  ).length;
  const visible = filterLevels(levels, query);
  const topics = visible.flatMap((level) => level.topic ?? []);
  const lessons = topics.flatMap((topic) => topic.subtopic ?? []);
  const next = !query && lessons.find((lesson) => !completed?.has(lesson.id));

  return (
    <>
      <header className={styles.header}>
        <div>
          <h1>Learning roadmap</h1>
          <p className={styles.totals} role="status">
            {count(visible.length, "level")} · {count(topics.length, "topic")} ·{" "}
            {count(lessons.length, "lesson")}
          </p>
        </div>
        <nav aria-label="Learning resources">
          <Link to="/practice">
            <TbTerminal2 aria-hidden />
            Coding Arena
          </Link>
          <Link to="/labs">
            <TbFlask aria-hidden />
            CS Labs
          </Link>
          {lessons.length > 0 && (
            <Link
              className={styles.start}
              to={lessonUrl(next ? next.id : lessons[0].id)}
            >
              {query
                ? "First match"
                : !next
                ? "Review lessons"
                : totalDone
                ? "Continue learning"
                : "Start learning"}{" "}
              <TbArrowRight aria-hidden />
            </Link>
          )}
        </nav>
      </header>

      <div className={styles.toolbar}>
        <div className={styles.tracks} role="group" aria-label="Learning track">
          {tracks.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={track === id}
              onClick={() => setTrack(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className={styles.search}>
          <TbSearch aria-hidden />
          <input
            ref={searchInput}
            type="search"
            aria-label="Search topics and lessons"
            placeholder="Search topics and lessons"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={clearSearch}
            >
              <TbX aria-hidden />
            </button>
          )}
        </div>
        <label className={styles.jump}>
          <TbRoute aria-hidden />
          Jump to level
          <TbChevronDown aria-hidden />
          <select
            aria-label="Jump to level"
            value=""
            onChange={jumpToLevel}
            disabled={!visible.length}
          >
            <option value="" disabled>
              Jump to level
            </option>
            {visible.map((level) => (
              <option key={level.Number} value={`level-${level.Number}`}>
                Level {level.Number} · {level.Level_title}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className={styles.summary} role="status">
        {failed ? (
          <p>
            Progress unavailable. <button onClick={retry}>Try again</button>
          </p>
        ) : !completed ? (
          "Loading progress…"
        ) : (
          <>
            <TbCircleCheckFilled aria-hidden />
            <strong>
              {totalDone} of {trackLessons.length} lessons complete
            </strong>
            <span>
              {signedIn
                ? "Saved to your account"
                : "Guest progress stays in this browser"}
            </span>
          </>
        )}
      </div>
      {visible.length ? (
        <ol className={styles.tree} aria-label="Learning roadmap" key={query}>
          {visible.map((level) => (
            <Level key={level.Number} level={level} searching={!!query} />
          ))}
        </ol>
      ) : (
        <p role="status" className={styles.message}>
          {query
            ? "No lessons match your search in this track."
            : "No levels available yet."}
        </p>
      )}
      {query && visible.length > 0 && (
        <button type="button" className={styles.finish} onClick={clearSearch}>
          <TbX aria-hidden /> Show full track
        </button>
      )}
      {!query && visible.length > 0 && (
        <Link className={styles.finish} to="/practice">
          <TbFlag aria-hidden /> Practice in the Coding Arena{" "}
          <TbArrowRight aria-hidden />
        </Link>
      )}
    </>
  );
}

export default function ContentsPage() {
  const [contents, setContents] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    getContents()
      .then((data) => {
        if (active) setContents(data);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  if (!contents && !failed) return <Loader />;

  return (
    <main className={styles.roadmap}>
      {failed ? (
        <div role="alert" className={styles.message}>
          <p>We couldn’t load the learning roadmap.</p>
          <button
            type="button"
            onClick={() => {
              setFailed(false);
              setAttempt(attempt + 1);
            }}
          >
            Try again
          </button>
        </div>
      ) : (
        <Roadmap contents={contents} />
      )}
    </main>
  );
}
