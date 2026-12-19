import React from "react";
import { useBreakpointValue } from "@chakra-ui/react";
import { FiChevronDown, FiSearch } from "react-icons/fi";

const companies = [
  "Adobe",
  "Amazon",
  "BNY",
  "Goldman Sachs",
  "JP Morgan",
  "Microsoft",
  "Oracle",
  "Texas Instruments",
  "Wells Fargo",
];

const SearchExperiences = ({
  draft,
  setDraft,
  role,
  company,
  changeFilters,
}) => {
  const placeholder = useBreakpointValue({
    base: "Search",
    md: "Search company, author or year",
  });

  return (
    <div className="archive-controls">
      <div className="archive-types" role="group" aria-label="Interview type">
        {[
          ["", "All roles"],
          ["Internship", "Internships"],
          ["Full Time", "Full-time"],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={role === value}
            onClick={() => changeFilters({ type: value })}
          >
            {label}
          </button>
        ))}
      </div>
      <form
        role="search"
        className="archive-search"
        onSubmit={(event) => {
          event.preventDefault();
          changeFilters({});
        }}
      >
        <button type="submit" aria-label="Search experiences">
          <FiSearch />
        </button>
        <input
          type="search"
          aria-label="Search by company, author or year"
          placeholder={placeholder}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
      </form>
      <label className="archive-company">
        <span className="sr-only">Filter by company</span>
        <select
          value={company}
          onChange={(event) => changeFilters({ company: event.target.value })}
        >
          <option value="">All companies</option>
          {companies.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <FiChevronDown aria-hidden="true" />
      </label>
    </div>
  );
};

export default SearchExperiences;
