import React from "react";
import { FiSearch } from "react-icons/fi";

const EVENT_TYPES = [
  { value: "All", label: "All" },
  { value: "Contest", label: "Contests" },
  { value: "Class", label: "Classes" },
  { value: "Event", label: "Events" },
];

const FilterEvent = ({
  setEventType,
  SearchQuery,
  setSearchQuery,
  FilterSearchHandler,
  EventType,
}) => {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {EVENT_TYPES.map((item) => {
          const isActive = EventType === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => setEventType(item.value)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                isActive
                  ? "glass-btn-primary"
                  : "glass-pill text-slate-300 hover:text-white hover:border-[#58CDFF]/40"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {setSearchQuery && FilterSearchHandler && (
        <div className="relative w-full md:w-72">
          <FiSearch
            onClick={FilterSearchHandler}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer hover:text-[#58CDFF]"
            size={16}
          />
          <input
            type="text"
            value={SearchQuery || ""}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") FilterSearchHandler();
            }}
            placeholder="Search events..."
            className="glass-input w-full rounded-xl pl-10 pr-4 py-2 text-sm"
          />
        </div>
      )}
    </div>
  );
};

export default FilterEvent;
