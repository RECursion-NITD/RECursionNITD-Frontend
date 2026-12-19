import React from "react";
import { Link } from "react-router-dom";
import { FiArrowUpRight, FiLayers } from "react-icons/fi";
import { FaAmazon, FaMicrosoft, FaGoogle } from "react-icons/fa";

const companyMarks = {
  amazon: FaAmazon,
  microsoft: FaMicrosoft,
  google: FaGoogle,
};
const postedDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const IECard = ({ interview }) => {
  const company = interview.company?.trim() || "Company unspecified";
  const Mark = companyMarks[company.toLowerCase()];
  const initials = company
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  const created = interview.created_at && new Date(interview.created_at);
  const rounds = interview.no_of_Rounds;
  const author = interview.user?.username;

  return (
    <li>
      <Link className="archive-entry" to={`/experience/detail/${interview.id}`}>
        <span className="archive-monogram" aria-hidden="true">
          {Mark ? <Mark /> : initials}
        </span>
        <div className="archive-position">
          <h3>{company}</h3>
          <p>{interview.job_Profile}</p>
        </div>
        <div className="archive-format">
          {interview.role_Type && (
            <span
              className="archive-role"
              data-intern={interview.role_Type === "Internship"}
            >
              {interview.role_Type}
            </span>
          )}
          {rounds > 0 && (
            <span className="archive-rounds">
              <FiLayers aria-hidden="true" /> {rounds}{" "}
              {Number(rounds) === 1 ? "round" : "rounds"}
            </span>
          )}
        </div>
        <div className="archive-byline">
          {author && <span>By {author}</span>}
          {created && !Number.isNaN(created.getTime()) && (
            <time dateTime={interview.created_at}>
              Posted {postedDate.format(created)}
            </time>
          )}
        </div>
        <span className="archive-year">{interview.year}</span>
        <FiArrowUpRight className="archive-row-arrow" aria-hidden="true" />
      </Link>
    </li>
  );
};

export default IECard;
