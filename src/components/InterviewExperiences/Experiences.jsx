import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FiEdit3, FiSearch } from "react-icons/fi";
import { SearchExp } from "../../api/experiences";
import classroom from "../../assets/images/Codingclasses.jpg";
import Pagination, { apiPageCount } from "../Pagination";
import IECard from "./IECard";
import SearchExperiences from "./SearchExperiences";
import "./experiences.css";

const Experiences = () => {
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState(search);
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  const resultsRef = useRef(null);
  const filtered = Boolean(company || role || search);

  useEffect(() => {
    let active = true;
    setStatus("loading");
    const terms = [company, search].filter(Boolean).join(" ");
    SearchExp(null, role, terms, page)
      .then((response) => {
        if (!Array.isArray(response?.results)) throw new Error("Invalid page");
        if (active) {
          setData(response);
          setStatus("ready");
        }
      })
      .catch(() => {
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [company, role, search, page, attempt]);

  const changeFilters = (changes) => {
    setSearch(draft.trim());
    setCompany(changes.company ?? company);
    setRole(changes.type ?? role);
    setPage(1);
  };

  const reset = () => {
    setDraft("");
    setCompany("");
    setRole("");
    setSearch("");
    setPage(1);
  };

  const turnPage = (number) => {
    setPage(number);
    resultsRef.current?.focus({ preventScroll: true });
    resultsRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
  };

  return (
    <main className="experience-archive">
      <header className="archive-hero">
        <div className="archive-photo" aria-hidden="true">
          <img src={classroom} alt="" />
        </div>
        <div className="archive-width archive-intro">
          <h1>
            Interview <em>Experiences</em>
          </h1>
          <p>
            Explore the roles, questions and interview rounds shared by the NIT
            Durgapur community.
          </p>
          <Link className="archive-share" to="/experience/add">
            <FiEdit3 aria-hidden="true" /> Share an experience
          </Link>
        </div>
      </header>

      <section
        className="archive-width archive-library"
        aria-labelledby="archive-heading"
      >
        <div className="archive-section-heading">
          <h2 id="archive-heading" ref={resultsRef} tabIndex={-1}>
            Browse experiences
          </h2>
          {status === "ready" && (
            <span role="status">
              {data.count.toLocaleString()}{" "}
              {data.count === 1 ? "experience" : "experiences"}
            </span>
          )}
        </div>
        <SearchExperiences
          {...{ draft, setDraft, company, role, changeFilters }}
        />

        {status === "loading" ? (
          <div className="archive-message" role="status">
            Loading experiences…
          </div>
        ) : status === "error" ? (
          <div className="archive-message" role="alert">
            <h3>Couldn’t load these experiences</h3>
            <button onClick={() => setAttempt((n) => n + 1)}>Try again</button>
            {(filtered || page > 1) && (
              <button onClick={reset}>View all experiences</button>
            )}
          </div>
        ) : data.results.length ? (
          <>
            <ul className="archive-list">
              {data.results.map((interview) => (
                <IECard key={interview.id} interview={interview} />
              ))}
            </ul>
            {(data.previous || data.next) && (
              <div className="mt-8">
                <Pagination label="Interview experience pages" page={page}
                  totalPages={apiPageCount(data, page)} onPageChange={turnPage} />
              </div>
            )}
          </>
        ) : (
          <div className="archive-message" role="status">
            <FiSearch aria-hidden="true" />
            <h3>
              {filtered ? "No matching experiences" : "No experiences yet"}
            </h3>
            {filtered ? (
              <button onClick={reset}>Clear filters</button>
            ) : (
              <Link to="/experience/add">Share the first experience</Link>
            )}
          </div>
        )}
      </section>
    </main>
  );
};

export default Experiences;
