import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FilterSearchEvents } from "../../api/events";
import Pagination, { apiPageCount } from "../Pagination";
import Loader from "../Loader";
import FilterEvent from "./FilterEvent";
import { EditIcon } from "@chakra-ui/icons";
import EventCard from "./EventCard";
import useAuth from "../../hooks/useAuth";
import { ROLES } from "../../utils/roles";
import { FaCalendarAlt } from "react-icons/fa";

const Events = () => {
  const [data, setData] = useState(null);
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState({ type: "All", search: "", page: 1 });
  const [status, setStatus] = useState("loading");
  const resultsRef = useRef(null);
  const { user } = useAuth();

  useEffect(() => {
    let active = true;
    setStatus("loading");
    FilterSearchEvents(query.type, query.search, query.page)
      .then((response) => {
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
  }, [query]);

  const applyFilters = (type) =>
    setQuery({ type, search: draft.trim(), page: 1 });
  const turnPage = (page) => {
    setQuery({ ...query, page });
    resultsRef.current.focus({ preventScroll: true });
    resultsRef.current.scrollIntoView({ block: "start" });
  };

  return (
    <div className="w-full min-h-[92vh] pt-24 pb-20 px-4 sm:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3.5">
              <div className="p-3 rounded-2xl bg-[#58CDFF]/15 border border-[#58CDFF]/30 text-[#58CDFF]">
                <FaCalendarAlt size={22} />
              </div>
              <div>
                <h1 className="gradient-heading text-3xl sm:text-4xl font-extrabold font-head">
                  Events
                </h1>
                <p className="text-slate-400 text-sm mt-1">
                  Classes, coding competitions, workshops, and community
                  sessions.
                </p>
              </div>
            </div>

            {user?.role <= ROLES.MODERATOR && (
              <Link to="/events/create">
                <button className="glass-btn-outline inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm">
                  <EditIcon />
                  Add Event
                </button>
              </Link>
            )}
          </div>

          <FilterEvent
            EventType={query.type}
            setEventType={applyFilters}
            SearchQuery={draft}
            setSearchQuery={setDraft}
            FilterSearchHandler={() => applyFilters(query.type)}
          />
        </div>

        {/* Events Grid */}
        <section
          aria-label="Event results"
          ref={resultsRef}
          tabIndex={-1}
          className="scroll-mt-24"
        >
          {status === "loading" ? (
            <Loader />
          ) : status === "error" ? (
            <div
              role="alert"
              className="glass-panel rounded-2xl p-8 text-center"
            >
              <p>Couldn’t load these events.</p>
              <button
                className="glass-btn-outline mt-3 rounded-xl px-4 py-2"
                onClick={() => setQuery({ ...query })}
              >
                Try again
              </button>
            </div>
          ) : data?.results?.length > 0 ? (
            <div className="mx-auto grid max-w-[17rem] grid-cols-1 gap-5 sm:max-w-xl sm:grid-cols-2 md:max-w-3xl md:grid-cols-3 lg:max-w-none lg:grid-cols-[repeat(4,minmax(0,15rem))] lg:justify-between">
              {data.results.map((event, key) => (
                <EventCard key={event.id ?? key} event={event} />
              ))}
            </div>
          ) : (
            <div className="glass-panel rounded-2xl p-12 text-center text-slate-400">
              No events found for the selected filter.
            </div>
          )}

          {status === "ready" && (data?.previous || data?.next) && (
            <div className="mt-8">
              <Pagination
                label="Event pages"
                page={query.page}
                totalPages={apiPageCount(data, query.page)}
                onPageChange={turnPage}
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Events;
