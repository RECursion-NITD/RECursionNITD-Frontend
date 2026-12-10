import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { GetDetailEvent } from "../../api/events";
import useLoading from "../../hooks/useLoading";
import Loader from "../Loader";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { format } from "date-fns";
import { Box, Image } from "@chakra-ui/react";
import {
  FaArrowLeft,
  FaCalendar,
  FaUserTie,
  FaCalendarCheck,
  FaCalendarMinus,
  FaClock,
  FaMapMarkerAlt,
} from "react-icons/fa";

function formatDate(inputDate) {
  const date = new Date(inputDate);
  return format(date, "MMM. dd, yy, h a");
}

const DetailEvent = () => {
  const { loading, setLoading } = useLoading();
  const { eventId } = useParams();
  const [event, setEvent] = useState();

  useEffect(() => {
    setLoading(true);
    GetDetailEvent(eventId)
      .then((res) => {
        setEvent(res);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [eventId]);

  if (loading) {
    return <Loader />;
  }

  const metaRows = [
    { icon: FaCalendar, label: "Category", value: event?.event_type },
    { icon: FaUserTie, label: "Open To", value: event?.target_year },
    {
      icon: FaCalendarCheck,
      label: "Start Time",
      value: event?.start_time ? formatDate(event.start_time) : null,
    },
    {
      icon: FaCalendarMinus,
      label: "End Time",
      value: event?.end_time ? formatDate(event.end_time) : null,
    },
    { icon: FaClock, label: "Duration", value: event?.duration },
    { icon: FaMapMarkerAlt, label: "Venue", value: event?.venue },
  ];

  return (
    <div className="w-full min-h-[92vh] pt-24 pb-20 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <Link
            to="/events"
            className="glass-btn-outline inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm"
          >
            <FaArrowLeft size={12} />
            Back to Events
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Panel: Info & Poster */}
          <div className="lg:col-span-5 glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
            <div>
              {event?.event_type && (
                <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#58CDFF]/15 text-[#58CDFF] border border-[#58CDFF]/30 mb-3">
                  {event.event_type}
                </span>
              )}
              <h1 className="gradient-heading text-2xl sm:text-3xl font-extrabold font-head">
                {event?.title}
              </h1>
            </div>

            <div className="space-y-3">
              {metaRows.map((row) =>
                row.value ? (
                  <div
                    key={row.label}
                    className="glass-card rounded-xl px-4 py-3 flex items-center gap-3"
                  >
                    <Box as={row.icon} color="#58CDFF" className="shrink-0" />
                    <span className="text-xs sm:text-sm font-semibold text-slate-400 w-28 shrink-0">
                      {row.label}
                    </span>
                    <div className="text-sm text-white font-medium flex-1 min-w-0">
                      <ReactMarkdown
                        rehypePlugins={[rehypeRaw]}
                        remarkPlugins={[remarkGfm]}
                      >
                        {String(row.value)}
                      </ReactMarkdown>
                    </div>
                  </div>
                ) : null
              )}
            </div>

            {event?.image && (
              <div className="rounded-2xl overflow-hidden border border-white/10 bg-slate-900/60">
                <Image
                  src={event.image}
                  alt={event?.title || "Event Image"}
                  className="w-full max-h-[420px] object-contain"
                />
              </div>
            )}
          </div>

          {/* Right Panel: Description / Materials */}
          <div className="lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-8">
            <h2 className="text-2xl font-bold font-head text-[#58CDFF] pb-4 mb-5 border-b border-white/10">
              {event?.event_type === "Class"
                ? `${event?.event_type} Materials`
                : `${event?.event_type || "Event"} Description`}
            </h2>

            <div className="markdown-style">
              <ReactMarkdown
                rehypePlugins={[rehypeRaw]}
                remarkPlugins={[remarkGfm]}
              >
                {event?.description || "No description provided."}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailEvent;
