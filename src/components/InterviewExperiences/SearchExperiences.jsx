/* eslint-disable */
import { Link } from "react-router-dom";
import React from "react";
import { FiSearch } from "react-icons/fi";
import { FaPlus } from "react-icons/fa";

const SearchExperiences = ({
  search,
  setSearch,
  setCompany,
  setInterviewType,
  FilterHandler,
  Company,
  InterviewType,
}) => {
  const companies = [
    "Company",
    "Microsoft",
    "Adobe",
    "Wells Fargo",
    "BNY",
    "Texas Instruments",
    "Oracle",
    "JP Morgan",
  ];
  const interviewType = ["All", "Internship", "Full Time"];

  return (
    <div className="mt-5 flex flex-col gap-3 w-full">
      <div className="relative flex w-full">
        <FiSearch
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg cursor-pointer hover:text-[#58CDFF]"
          onClick={FilterHandler}
        />
        <input
          value={search}
          className="glass-input h-11 w-full rounded-xl pl-11 pr-4 text-sm"
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              FilterHandler();
            }
          }}
          placeholder="Search experiences by company, role, or topic..."
        />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <select
            onChange={(e) =>
              setCompany(e.target.value === "Company" ? null : e.target.value)
            }
            value={Company === null ? "Company" : Company}
            className="glass-input h-10 w-full rounded-xl px-3 text-sm 900px:hidden"
          >
            {companies.map((company, idx) => (
              <option
                key={idx}
                value={company}
                style={{ background: "#0B1120", color: "white" }}
              >
                {company}
              </option>
            ))}
          </select>

          <select
            className="glass-input h-10 w-full sm:w-52 rounded-xl px-3 text-sm"
            onChange={(e) =>
              setInterviewType(e.target.value === "All" ? null : e.target.value)
            }
            value={InterviewType === null ? "All" : InterviewType}
          >
            {interviewType.map((type, idx) => (
              <option
                key={idx}
                value={type}
                style={{ background: "#0B1120", color: "white" }}
              >
                {type}
              </option>
            ))}
          </select>
        </div>

        <Link to="/experience/add" className="shrink-0">
          <button
            type="button"
            className="glass-btn-primary w-full sm:w-auto h-10 px-5 rounded-xl text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <FaPlus size={12} />
            Post Experience
          </button>
        </Link>
      </div>
    </div>
  );
};

export default SearchExperiences;
