import React from "react";
import {
  TbRocket,
  TbBolt,
  TbFlame,
  TbShield,
  TbDiamond,
  TbPlanet,
  TbMountain,
  TbAward,
  TbMedal,
  TbCrown,
  TbTrophy,
  TbCpu,
  TbDatabase,
  TbWorld,
  TbHierarchy,
  TbCheck,
  TbFlag,
} from "react-icons/tb";
import styles from "./Roadmap.module.css";

const ranks = [
  TbRocket,
  TbBolt,
  TbFlame,
  TbShield,
  TbDiamond,
  TbPlanet,
  TbMountain,
  TbAward,
  TbMedal,
  TbCrown,
  TbTrophy,
  TbCpu,
  TbDatabase,
  TbWorld,
  TbHierarchy,
];

export default function LevelBadge({ number, finished }) {
  const Emblem = finished ? TbCheck : ranks[number] || TbFlag;
  return (
    <span className={styles.badge} aria-hidden>
      <svg viewBox="0 0 144 96" fill="none" stroke="currentColor">
        <g strokeWidth="1.25">
          <path d="M72 2 111 24V72L72 94 33 72V24Z" opacity=".48" />
          <path d="m38 16 34-14 34 14M38 80l34 14 34-14" opacity=".28" />
          <path d="M72 8 106 27V69L72 88 38 69V27Z" fill="#0b1627" />
          <path
            d="M72 8 106 27 99 31 72 16 45 31 38 27Z"
            fill="currentColor"
            fillOpacity=".5"
          />
          <path
            d="M38 27 45 31V65L38 69ZM106 27 99 31V65L106 69Z"
            fill="currentColor"
            fillOpacity=".18"
          />
          <path
            d="M38 69 45 65 72 80 99 65 106 69 72 88Z"
            fill="currentColor"
            fillOpacity=".36"
          />
          <path
            d="M72 16 99 31V65L72 80 45 65V31Z"
            fill="currentColor"
            fillOpacity=".1"
          />
          <path d="M72 8V16M72 80V88" />
        </g>
        {[false, true].map((flip) => (
          <g
            key={String(flip)}
            transform={flip ? "translate(144) scale(-1 1)" : undefined}
            fill="currentColor"
            stroke="none"
          >
            <path d="M1 32 34 40V48L12 42Z" />
            <path d="M10 46 34 52V59L19 55Z" opacity=".7" />
            <path d="M18 59 34 63V70L26 68Z" opacity=".4" />
            <path d="m26 22 3 5-3 5-3-5Z" />
          </g>
        ))}
      </svg>
      <Emblem />
    </span>
  );
}
