import React, { useEffect, useRef, useState } from "react";
import logo from "../assets/images/Recursion_logo.svg";

const FlipCard = () => {
  const cardRef = useRef(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [hasFlipped, setHasFlipped] = useState(false);

  const handleScroll = () => {
    if (!cardRef.current) return;
    const cardTop = cardRef.current.getBoundingClientRect().top;
    const windowHeight = window.innerHeight;

    if (cardTop < windowHeight && cardTop > 0 && !hasFlipped) {
      setIsFlipped(true);
      setHasFlipped(true);
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [hasFlipped]);

  const cardData = [
    {
      backTitle: "Mission",
      backContent:
        "Working towards the improvement of campus's coding culture by organizing regular coding classes, coding contests, and geeky sessions.",
    },
    {
      backTitle: "Value",
      backContent:
        "We believe that helping each other is the only way. We take care and always look to get the best out of everyone.",
    },
    {
      backTitle: "Vision",
      backContent:
        "To grow as a strong community in the world of coding, to make an impact in various fields and uphold the integrity of NIT Durgapur as a technical institution.",
    },
  ];

  return (
    <>
      <style>{`
        .perspective {
          perspective: 1200px;
        }
        .flip-card-inner {
          transform-style: preserve-3d;
          transition: transform 0.75s cubic-bezier(0.4, 0, 0.2, 1);
          transition-delay: 0.2s;
        }
        .flip-card-front,
        .flip-card-back {
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
      `}</style>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {cardData.map((card, index) => (
          <div
            ref={index === 0 ? cardRef : null}
            key={index}
            onClick={() => setIsFlipped((prev) => !prev)}
            className="perspective h-64 sm:h-72 cursor-pointer group"
          >
            <div
              className={`flip-card-inner relative w-full h-full ${
                isFlipped ? "rotate-y-180" : ""
              }`}
            >
              {/* Front Face */}
              <div className="flip-card-front glass-card absolute inset-0 rounded-2xl flex flex-col items-center justify-center p-6 overflow-hidden">
                <div className="relative z-10 w-24 h-24 rounded-2xl bg-[#58CDFF]/10 border border-[#58CDFF]/25 flex items-center justify-center p-4 mb-4">
                  <img
                    src={logo}
                    alt="RECursion Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="relative z-10 text-xs font-semibold uppercase tracking-widest text-[#58CDFF]">
                  {card.backTitle}
                </span>
              </div>

              {/* Back Face */}
              <div className="flip-card-back glass-card group-hover:border-[#58CDFF]/45 transition-all duration-300 absolute inset-0 rounded-2xl flex flex-col items-center justify-start text-center p-7 pt-10 rotate-y-180 overflow-hidden">
                <div className="relative z-10 mb-4 flex flex-col items-center">
                  <span className="px-3 py-1 rounded-full text-xl font-bold uppercase tracking-widest bg-[#58CDFF]/15 text-[#58CDFF] border border-[#58CDFF]/30 mb-3">
                    {card.backTitle}
                  </span>
                </div>

                <p className="relative z-10 text-slate-200 text-sm sm:text-base leading-relaxed">
                  {card.backContent}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default FlipCard;
