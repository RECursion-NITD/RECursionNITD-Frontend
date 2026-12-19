import React from "react";
import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";

const IECardblack = ({ interview }) => (
  <Link
    className="story-related-link"
    to={`/experience/detail/${interview.id}`}
  >
    <span>
      <strong>{interview.company}</strong>
      <span>
        {[interview.job_Profile, interview.year].filter(Boolean).join(" · ")}
      </span>
      {interview.user?.username && <small>By {interview.user.username}</small>}
    </span>
    <FiArrowUpRight aria-hidden="true" />
  </Link>
);

export default IECardblack;
