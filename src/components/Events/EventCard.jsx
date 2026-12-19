import React, { useRef } from "react";
import { Image } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { FaClock, FaCalendarAlt, FaArrowRight } from "react-icons/fa";
import FallbackImage from "../../assets/images/REC_BLACK_with_white_background.png";

import { formatEventDuration, formatEventTime } from "./eventTime";

const MAX_TILT_DEG = 5;

const REST_SHADOW =
  "0 6px 0 rgba(8, 13, 26, 0.98), 0 8px 32px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.14), inset 1px 0 0 rgba(255, 255, 255, 0.08)";
const HOVER_SHADOW =
  "0 10px 0 rgba(8, 13, 26, 0.98), 0 14px 40px rgba(0, 0, 0, 0.48), 0 0 24px rgba(88, 205, 255, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 1px 0 0 rgba(255, 255, 255, 0.1)";

const EventCard = ({ event }) => {
  const cardRef = useRef(null);
  const duration = formatEventDuration(event.start_time, event.end_time);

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
        <Image
          src={event.image || FallbackImage}
          alt={event.title || "RECursion Event Poster"}
          className="aspect-[4/5] w-full shrink-0 object-contain bg-slate-900/70"
        />

        {/* Body */}
        <div className="flex flex-1 flex-col gap-2 border-t border-white/10 p-3">
          <h3
            className="text-[15px] leading-5 font-bold font-head text-white group-hover:text-[#58CDFF] transition-colors line-clamp-2 break-words [text-wrap:balance]"
            title={event.title}
          >
            {event.title}
          </h3>

          <div className="mt-auto space-y-1.5 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <FaCalendarAlt className="text-[#58CDFF] shrink-0" size={13} />
              <span className="[text-wrap:balance]">
                {formatEventTime(event.start_time, event.end_time)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {duration && (
                <>
                  <FaClock className="text-[#58CDFF] shrink-0" size={13} />
                  <span>{duration}</span>
                </>
              )}
              <span className="sr-only">View Details</span>
              <FaArrowRight className="ml-auto shrink-0 text-[#58CDFF] transition-transform duration-200 group-hover:translate-x-1" />
            </div>
          </div>
        </div>

        {/* Bottom Glowing Accent Line (matches Home page cards) */}
        <div className="absolute bottom-0 inset-x-6 h-[2px] bg-gradient-to-r from-transparent via-[#58CDFF]/60 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      </div>
    </Link>
  );
};

export default EventCard;
