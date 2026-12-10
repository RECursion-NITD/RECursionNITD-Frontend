import React, { useRef } from "react";
import { Image } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { FaClock, FaCalendarAlt, FaArrowRight } from "react-icons/fa";
import FallbackImage from "../../assets/images/REC_BLACK_with_white_background.png";

const formatDate = (inputDate) => {
  const date = new Date(inputDate);
  const months = [
    "Jan.",
    "Feb.",
    "Mar.",
    "Apr.",
    "May",
    "Jun.",
    "Jul.",
    "Aug.",
    "Sept.",
    "Oct.",
    "Nov.",
    "Dec.",
  ];

  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  const hour = date.getHours();
  const period = hour >= 12 ? "p.m." : "a.m.";
  const formattedHour = hour % 12 || 12;

  return `${month} ${day}, ${year}, ${formattedHour} ${period}`;
};

const MAX_TILT_DEG = 5;

const REST_SHADOW =
  "0 6px 0 rgba(8, 13, 26, 0.98), 0 8px 32px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 1px 0 0 rgba(255, 255, 255, 0.08)";
const HOVER_SHADOW =
  "0 10px 0 rgba(8, 13, 26, 0.98), 0 14px 40px rgba(0, 0, 0, 0.48), 0 0 24px rgba(88, 205, 255, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 1px 0 0 rgba(255, 255, 255, 0.1)";

const EventCard = ({ event }) => {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = x / rect.width - 0.5;
    const ny = y / rect.height - 0.5;

    const rotateY = (nx * MAX_TILT_DEG * 2).toFixed(2);
    const rotateX = (-ny * MAX_TILT_DEG * 2).toFixed(2);

    card.style.transition =
      "transform 90ms ease-out, border-color 0.25s ease, box-shadow 0.25s ease";
    card.style.transform = `perspective(1100px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px) scale3d(1.015, 1.015, 1.015)`;
    card.style.boxShadow = HOVER_SHADOW;
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    if (card) {
      card.style.transition =
        "transform 450ms cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s ease, box-shadow 0.35s ease";
      card.style.transform =
        "perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0px) scale3d(1, 1, 1)";
      card.style.boxShadow = REST_SHADOW;
    }
  };

  return (
    <Link
      to={`/events/detail/${event.id}`}
      className="block h-full pb-2"
      style={{ perspective: "1100px" }}
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transformStyle: "preserve-3d",
          willChange: "transform",
          boxShadow: REST_SHADOW,
        }}
        className="relative glass-card rounded-2xl overflow-hidden flex flex-col h-full cursor-pointer group border border-white/12 border-b-[3px] border-b-white/10 hover:border-[#58CDFF]/45"
      >
        {/* Image Frame */}
        <div className="relative h-56 w-full bg-slate-900/70 overflow-hidden flex items-center justify-center border-b border-white/10">
          <Image
            src={event.image || FallbackImage}
            alt={event.title || "RECursion Event Poster"}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {event.event_type && (
            <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-[#060913]/80 backdrop-blur-md text-[#58CDFF] border border-[#58CDFF]/40">
              {event.event_type}
            </span>
          )}
        </div>

        {/* Body */}
        <div className="p-5 flex flex-col flex-1 justify-between">
          <div>
            <h3
              className="text-lg font-bold font-head text-white group-hover:text-[#58CDFF] transition-colors mb-3 line-clamp-2"
              title={event.title}
            >
              {event.title}
            </h3>

            <div className="space-y-2 text-xs sm:text-sm text-slate-300">
              <div className="flex items-center gap-2">
                <FaCalendarAlt className="text-[#58CDFF] shrink-0" size={13} />
                <span>{formatDate(event.start_time)}</span>
              </div>
              {event.duration && (
                <div className="flex items-center gap-2">
                  <FaClock className="text-[#58CDFF] shrink-0" size={13} />
                  <span>{event.duration}</span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-[#58CDFF]">
            <span>View Details</span>
            <FaArrowRight className="transition-transform duration-200 group-hover:translate-x-1" />
          </div>
        </div>

        {/* Bottom Glowing Accent Line (matches Home page cards) */}
        <div className="absolute bottom-0 inset-x-6 h-[2px] bg-gradient-to-r from-transparent via-[#58CDFF]/60 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      </div>
    </Link>
  );
};

export default EventCard;
