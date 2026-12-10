/* eslint-disable */
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getEvents, FilterSearchEvents, getNextEvents } from "../../api/events";
import useLoading from "../../hooks/useLoading";
import Loader from "../Loader";
import FilterEvent from "./FilterEvent";
import { EditIcon } from "@chakra-ui/icons";
import EventCard from "./EventCard";
import useAuth from "../../hooks/useAuth";
import { ROLES } from "../../utils/roles";
import { FaCalendarAlt } from "react-icons/fa";

const Events = () => {
  const [Events, setEvents] = useState([]);
  const { loading, setLoading } = useLoading();
  const [SearchQuery, setSearchQuery] = useState("");
  const [EventType, setEventType] = useState("All");
  const { user } = useAuth();

  const FilterSearchHandler = () => {
    setLoading(true);
    FilterSearchEvents(EventType, SearchQuery)
      .then((response) => {
        setEvents(response);
        setLoading(false);
        setSearchQuery("");
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    setLoading(true);
    getEvents()
      .then((response) => {
        setEvents(response);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    FilterSearchHandler();
  }, [EventType]);

  const NextEvents = async (url) => {
    const results = await getNextEvents(url);
    setEvents(results);
  };

  return loading ? (
    <Loader />
  ) : (
    <div className="w-full min-h-[92vh] pt-24 pb-20 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3.5">
              <div className="p-3 rounded-2xl bg-[#58CDFF]/15 border border-[#58CDFF]/30 text-[#58CDFF]">
                <FaCalendarAlt size={22} />
              </div>
              <div>
                <h1 className="gradient-heading text-3xl sm:text-4xl font-extrabold font-head">
                  Events &amp; Contests
                </h1>
                <p className="text-slate-400 text-sm mt-1">
                  Classes, coding competitions, workshops, and community sessions.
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
            EventType={EventType}
            setEventType={setEventType}
            SearchQuery={SearchQuery}
            setSearchQuery={setSearchQuery}
            FilterSearchHandler={FilterSearchHandler}
          />
        </div>

        {/* Events Grid */}
        {Events?.results?.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Events.results.map((event, key) => (
              <EventCard key={event.id ?? key} event={event} />
            ))}
          </div>
        ) : (
          <div className="glass-panel rounded-2xl p-12 text-center text-slate-400">
            No events found for the selected filter.
          </div>
        )}

        {/* Pagination */}
        {(Events?.previous || Events?.next) && (
          <div className="flex items-center justify-center gap-4 mt-10">
            {Events?.previous && (
              <button
                className="glass-btn-outline px-6 py-2.5 rounded-xl text-sm"
                onClick={() => NextEvents(Events.previous)}
              >
                Previous
              </button>
            )}
            {Events?.next && (
              <button
                className="glass-btn-primary px-6 py-2.5 rounded-xl text-sm"
                onClick={() => NextEvents(Events.next)}
              >
                Next
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Events;
