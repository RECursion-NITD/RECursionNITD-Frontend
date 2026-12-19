import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaChevronLeft,
  FaChevronRight,
  FaCode,
  FaComments,
  FaCompass,
  FaBolt,
  FaTrophy,
} from "react-icons/fa";
import Codingclasses from "../assets/images/Codingclasses.jpg";
import ama from "../assets/images/AMMA.jpg";
import rechase from "../assets/images/rechase.jpg";
import recodeImg from "../assets/images/INSTA_RECODE.png";
import icpcImg from "../assets/images/icpc.jpg";
import { FilterSearchEvents } from "../api/events";

const AUTOPLAY_DURATION_MS = 6500;

const getLatestEventImage = (response, matchesTitle) => {
  const events = Array.isArray(response?.results) ? response.results : [];
  return events
    .filter((event) => event.image && matchesTitle(event.title || ""))
    .sort(
      (left, right) =>
        new Date(right.start_time).getTime() - new Date(left.start_time).getTime()
    )[0]?.image;
};

const ACTIVITIES = [
  {
    id: "coding-classes",
    code: "01",
    shortName: "Classes",
    header: "Coding Classes",
    category: "Flagship Workshop",
    tagline: "From Fundamentals to Expert",
    description:
      "Dive into the world of programming with our dynamic and interactive coding classes! Whether you're a complete beginner or looking to advance your skills, our classes are designed to cater to all levels.",
    highlights: ["DSA & Algorithms", "Live Problem Solving", "Beginner Friendly"],
    accent: "#58CDFF",
    accentSecondary: "#34AAFF",
    image: Codingclasses,
    icon: FaCode,
  },
  {
    id: "ama",
    code: "02",
    shortName: "AMA",
    header: "Ask Me Anything (AMA)",
    category: "Alumni Mentorship",
    tagline: "Direct Access to Industry Pioneers",
    description:
      "Ask Me Anything (AMA) is an interactive session with our esteemed alumni for career-related tips, interview strategies, and candid advice.",
    highlights: ["Top Tech Alumni", "Career Roadmaps", "Live Q&A"],
    accent: "#38BDF8",
    accentSecondary: "#818CF8",
    image: ama,
    icon: FaComments,
  },
  {
    id: "rechase",
    code: "03",
    shortName: "REChase",
    header: "REChase",
    category: "Annual Campus Hunt",
    tagline: "Decode Clues Across NIT Durgapur",
    description:
      "Annual treasure hunt competition which involves solving cryptic riddles, cracking logic puzzles, and racing to various locations inside the campus.",
    highlights: ["Cryptic Riddles", "Campus-Wide", "Team Strategy"],
    accent: "#2DD4BF",
    accentSecondary: "#58CDFF",
    image: rechase,
    icon: FaCompass,
  },
  {
    id: "recode",
    code: "04",
    shortName: "RECode",
    header: "RECode",
    category: "Monthly Contest",
    tagline: "Compete. Climb. Conquer.",
    description:
      "Put your coding skills to the test in our monthly RECode contest where programmers of all levels solve challenging problems, showcase their talents, and compete for amazing prizes.",
    highlights: ["Editorial Sessions", "Prizes & Swag"],
    accent: "#60A5FA",
    accentSecondary: "#58CDFF",
    image: recodeImg,
    icon: FaBolt,
  },
  {
    id: "icpc",
    code: "05",
    shortName: "ICPC",
    category: "World Finals Prep",
    header: "ICPC Mentorship",
    tagline: "Forging Regional & World Finalists",
    description:
      "We offer a range of support programs specifically designed to improve student participation and performance in The International Collegiate Programming Contest.",
    highlights: ["Team Training", "Mock Regionals", "Senior Mentors"],
    accent: "#818CF8",
    accentSecondary: "#34AAFF",
    image: icpcImg,
    icon: FaTrophy,
  },
];

/**
 * Custom vector logotype / emblem for each club activity.
 */
function ActivityLogotype({ id, accent, accentSecondary }) {
  const gradId = `logo-grad-${id}`;

  const renderGlyph = () => {
    switch (id) {
      case "coding-classes":
        return (
          <>
            <path
              d="M17 15L9 22L17 29"
              stroke={`url(#${gradId})`}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M27 15L35 22L27 29"
              stroke={`url(#${gradId})`}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M24 12L20 32"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.9"
            />
          </>
        );
      case "ama":
        return (
          <>
            <path
              d="M10 14C10 11.7909 11.7909 10 14 10H30C32.2091 10 34 11.7909 34 14V25C34 27.2091 32.2091 29 30 29H21L14 35V29H14C11.7909 29 10 27.2091 10 25V14Z"
              stroke={`url(#${gradId})`}
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <circle cx="17" cy="19.5" r="1.8" fill="#FFFFFF" />
            <circle cx="22" cy="19.5" r="1.8" fill={accent} />
            <circle cx="27" cy="19.5" r="1.8" fill="#FFFFFF" />
          </>
        );
      case "rechase":
        return (
          <>
            <circle
              cx="22"
              cy="22"
              r="12.5"
              stroke={`url(#${gradId})`}
              strokeWidth="2.4"
              strokeDasharray="4 2.5"
            />
            <polygon
              points="22,12 25.5,22 22,32 18.5,22"
              fill={`url(#${gradId})`}
              opacity="0.9"
            />
            <circle cx="22" cy="22" r="2.2" fill="#060913" />
          </>
        );
      case "recode":
        return (
          <>
            <path
              d="M24 8L12 24H21L19 36L32 19H23L24 8Z"
              stroke={`url(#${gradId})`}
              strokeWidth="2.4"
              strokeLinejoin="round"
              fill={accent}
              fillOpacity="0.16"
            />
          </>
        );
      case "icpc":
        return (
          <>
            <circle cx="22" cy="13" r="4" stroke={accent} strokeWidth="2.4" />
            <circle cx="13" cy="29" r="4" stroke={accentSecondary} strokeWidth="2.4" />
            <circle cx="31" cy="29" r="4" stroke="#FFFFFF" strokeWidth="2.4" opacity="0.9" />
            <path
              d="M19.8 16.5L15.2 25.5M24.2 16.5L28.8 25.5M17 29H27"
              stroke={`url(#${gradId})`}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </>
        );
      case "alohomora":
      default:
        return (
          <>
            <circle
              cx="22"
              cy="17"
              r="6.5"
              stroke={`url(#${gradId})`}
              strokeWidth="2.5"
            />
            <path
              d="M22 23.5V34M22 29H27M22 33H25.5"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="22" cy="17" r="2" fill={accent} />
          </>
        );
    }
  };

  return (
    <div
      className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shrink-0 overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${accent}18 0%, rgba(13,19,34,0.85) 100%)`,
        border: `1px solid ${accent}40`,
      }}
    >
      <svg className="w-9 h-9 sm:w-10 sm:h-10" viewBox="0 0 44 44" fill="none">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor={accent} />
            <stop offset="100%" stopColor={accentSecondary} />
          </linearGradient>
        </defs>
        {renderGlyph()}
      </svg>
    </div>
  );
}

const CarouselWithContent = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [eventImages, setEventImages] = useState({});

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      FilterSearchEvents("All", "RECode"),
      FilterSearchEvents("All", "AMA"),
      FilterSearchEvents("All", "ICPC"),
    ])
      .then(([recodeEvents, amaEvents, icpcEvents]) => {
        if (cancelled) return;

        setEventImages({
          recode: getLatestEventImage(recodeEvents, (title) =>
            /^recode\b/i.test(title)
          ),
          ama: getLatestEventImage(amaEvents, (title) =>
            /ama|ask me anything/i.test(title)
          ),
          icpc: getLatestEventImage(icpcEvents, (title) =>
            /icpc/i.test(title)
          ),
        });
      })
      .catch((error) => {
        console.error("Could not load recent activity images from Events.", error);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % ACTIVITIES.length);
  }, []);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev === 0 ? ACTIVITIES.length - 1 : prev - 1));
  }, []);

  useEffect(() => {
    if (isPaused) return undefined;
    const interval = setInterval(handleNext, AUTOPLAY_DURATION_MS);
    return () => clearInterval(interval);
  }, [isPaused, handleNext]);

  const active = ACTIVITIES[activeIndex];
  const activeImage = eventImages[active.id] || active.image;

  return (
    <div
      className="w-full max-w-6xl mx-auto"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Interactive Activity Logotype Dock */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3 mb-6">
        {ACTIVITIES.map((item, idx) => {
          const isActive = idx === activeIndex;
          const IconComponent = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative group rounded-2xl px-3 py-3 sm:py-3.5 text-left transition-all duration-300 overflow-hidden ${
                isActive
                  ? "text-white border border-[#58CDFF]/45"
                  : "glass-card text-slate-400 hover:text-white hover:border-[#58CDFF]/30"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeActivityPill"
                  transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  className="absolute inset-0 rounded-2xl"
                  style={{
                    background: `linear-gradient(135deg, ${item.accent}24 0%, rgba(13,19,34,0.92) 100%)`,
                  }}
                />
              )}

              <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-center gap-2 sm:gap-2.5">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 ${
                    isActive
                      ? "scale-110 bg-[#58CDFF]/20 text-[#58CDFF] border border-[#58CDFF]/40"
                      : "bg-white/5 text-slate-400 group-hover:text-[#58CDFF] group-hover:bg-[#58CDFF]/10"
                  }`}
                >
                  <IconComponent className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0 text-center sm:text-left">
                  
                  <span className="block text-xs sm:text-sm font-bold font-head truncate justify-center align-middle sm:justify-start sm:align-top text-slate-200">
                    {item.shortName}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Spotlight Showcase */}
      <div className="relative">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-center">
          {/* Left: Media Canvas directly on website background */}
          <div className="lg:col-span-7 relative flex flex-col items-center">
            {/* Top Bar: Counter & Controls */}
            <div className="w-full flex items-center justify-between mb-3 px-1">
              <p className="text-xs sm:text-sm font-semibold text-[#9ce0ff] tracking-wide truncate pr-3">
                {active.tagline}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous activity"
                  className="glass-card w-8 h-8 rounded-full flex items-center justify-center text-white hover:border-[#58CDFF] hover:text-[#58CDFF] transition"
                >
                  <FaChevronLeft className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next activity"
                  className="glass-card w-8 h-8 rounded-full flex items-center justify-center text-white hover:border-[#58CDFF] hover:text-[#58CDFF] transition"
                >
                  <FaChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Image Stage aligned to bottom-center so all images share the exact same anchor */}
            <div className="relative w-full h-[300px] sm:h-[380px] lg:h-[450px] flex items-end justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full h-full flex items-end justify-center"
                >
                  <img
                    src={activeImage}
                    alt={active.header}
                    style={{
                      maskImage:
                        "radial-gradient(ellipse 94% 94% at 50% 50%, black 76%, transparent 100%)",
                      WebkitMaskImage:
                        "radial-gradient(ellipse 94% 94% at 50% 50%, black 76%, transparent 100%)",
                    }}
                    className={`max-w-full max-h-full transition-transform duration-500 ${
                      active.imageClass || "w-full h-full object-contain object-bottom"
                    }`}
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Curved-Corner Arrow Connector: Writing Panel -> through passage -> Bottom-Center of Image */}
            <div className="hidden lg:block w-full h-9 relative -mt-1 pointer-events-none">
              <svg
                viewBox="0 0 600 36"
                preserveAspectRatio="none"
                className="w-full h-full overflow-visible"
                fill="none"
                aria-hidden="true"
              >
                {/* Rounded-corner path: text box left edge -> down passage -> left under image -> up into bottom-center */}
                <path
                  d="M 624 -155 H 618 Q 612 -155 612 -143 V 16 Q 612 26 596 26 H 316 Q 300 26 300 16 V 5"
                  stroke="rgba(88, 205, 255, 0.55)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
                {/* Source Anchor Dot at left edge of writing box */}
                <circle
                  cx="624"
                  cy="-155"
                  r="4"
                  fill="#060913"
                  stroke="#58CDFF"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
                {/* Upward Arrowhead pointing into the bottom-center of the image */}
                <path
                  d="M 294 12 L 300 3 L 306 12"
                  stroke="#58CDFF"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
                {/* Animated data-flow dot traveling along the path */}
                <circle r="3.5" fill="#58CDFF">
                  <animateMotion
                    dur="2.6s"
                    repeatCount="indefinite"
                    path="M 624 -155 H 618 Q 612 -155 612 -143 V 16 Q 612 26 596 26 H 316 Q 300 26 300 16 V 5"
                  />
                </circle>
              </svg>
            </div>

            {/* Mobile: Curved Vertical Arrow from bottom-center of image into writing card */}
            <div className="flex lg:hidden items-center justify-center relative h-11 w-full -mt-1">
              <svg
                viewBox="0 0 60 44"
                className="h-11 w-16 overflow-visible"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M 30 2 C 18 16, 42 28, 30 42"
                  stroke="rgba(88, 205, 255, 0.5)"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
                <circle
                  cx="30"
                  cy="2"
                  r="3.5"
                  fill="#060913"
                  stroke="#58CDFF"
                  strokeWidth="1.5"
                />
                <path
                  d="M 24 35 L 30 42 L 36 35"
                  stroke="#58CDFF"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* Right: Logotype & Editorial Details */}
          <div className="lg:col-span-5 glass-panel rounded-3xl flex flex-col justify-between text-left p-5 sm:p-7 lg:p-8 h-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={`content-${active.id}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="flex flex-col h-full justify-between"
              >
                <div>
                  {/* Custom Activity Logotype Lockup */}
                  <div className="flex items-center gap-4 mb-6">
                    <motion.div
                      animate={{ y: [0, -4, 0] }}
                      transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <ActivityLogotype
                        id={active.id}
                        accent={active.accent}
                        accentSecondary={active.accentSecondary}
                      />
                    </motion.div>
                    <div>
                      <h3 className="text-2xl sm:text-3xl font-extrabold font-head gradient-heading leading-tight">
                        {active.header}
                      </h3>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
                    {active.description}
                  </p>

                 
                </div>

                {/* Bottom Coding-Themed Execution Slider */}
                <div className="pt-4 border-t border-white/10">
                  <div className="rounded-xl bg-[#060913]/85 border border-white/10 px-3.5 py-3 font-mono">
                    <div className="flex items-center justify-between text-[11px] sm:text-xs mb-2.5 gap-2">
                      <div className="flex items-center gap-1.5 min-w-0 truncate">
                        <span className="text-emerald-400 font-bold">$</span>
                        <span className="text-slate-400">run</span>
                        <span className="text-[#58CDFF] truncate">
                          activities[{activeIndex}].{active.id.replace(/-/g, "_")}()
                        </span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-[#58CDFF]/10 border border-[#58CDFF]/30 text-[#58CDFF] shrink-0">
                        {isPaused ? "PAUSED" : "RUNNING"}
                      </span>
                    </div>

                    {/* Interactive Code-Pipeline Segment Slider */}
                    <div className="grid grid-cols-5 gap-1.5 mb-2.5">
                      {ACTIVITIES.map((item, idx) => {
                        const isCurrent = idx === activeIndex;
                        const isPassed = idx < activeIndex;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveIndex(idx)}
                            aria-label={`Jump to ${item.header}`}
                            className="group relative h-2 rounded-sm bg-white/10 overflow-hidden cursor-pointer focus:outline-none"
                            title={`${item.code} · ${item.header}`}
                          >
                            {isPassed && (
                              <div
                                className="absolute inset-0 rounded-sm opacity-75"
                                style={{ backgroundColor: item.accent }}
                              />
                            )}
                            {isCurrent && !isPaused && (
                              <motion.div
                                key={`seg-prog-${active.id}`}
                                initial={{ width: "0%" }}
                                animate={{ width: "100%" }}
                                transition={{
                                  duration: AUTOPLAY_DURATION_MS / 1000,
                                  ease: "linear",
                                }}
                                className="h-full rounded-sm relative"
                                style={{
                                  background: `linear-gradient(90deg, ${active.accent}, ${active.accentSecondary})`,
                                  boxShadow: `0 0 10px ${active.accent}`,
                                }}
                              />
                            )}
                            {isCurrent && isPaused && (
                              <div
                                className="h-full w-full rounded-sm opacity-80"
                                style={{ backgroundColor: active.accent }}
                              />
                            )}
                            {!isCurrent && !isPassed && (
                              <div className="h-full w-0 group-hover:w-full transition-all duration-300 bg-white/25 rounded-sm" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                  
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarouselWithContent;
