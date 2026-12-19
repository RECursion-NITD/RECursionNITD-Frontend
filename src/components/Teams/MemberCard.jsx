import { useId, useRef, useState } from "react";
import { FaFacebook, FaLinkedin, FaPhoneAlt } from "react-icons/fa";
import { motion, useReducedMotion } from "framer-motion";

// Measure the stationary grid cell so the card's tilt never feeds back into the pointer position.
function trackPointer(event) {
  if (event.pointerType === "touch") return;
  const cell = event.currentTarget;
  const rect = cell.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  cell.style.setProperty("--member-x", x);
  cell.style.setProperty("--member-y", y);
}

export default function MemberCard({ member, index }) {
  const [open, setOpen] = useState(false);
  const button = useRef(null);
  const detailsId = useId();
  const reduceMotion = useReducedMotion();
  const {
    name,
    image,
    designation,
    branch,
    url_LinkedIn: linkedIn,
    url_Facebook: facebook,
    mobile,
  } = member;

  const hasDetails = Boolean(branch || linkedIn || facebook || mobile);
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");

  return (
    <motion.li
      className="member-slot"
      data-open={open}
      onPointerEnter={(event) => {
        if (hasDetails && event.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (
          event.pointerType === "mouse" &&
          !event.currentTarget.querySelector(":focus-visible")
        )
          setOpen(false);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          button.current.focus();
          setOpen(false);
        }
      }}
      onPointerMove={reduceMotion ? undefined : trackPointer}
      initial={reduceMotion ? false : { opacity: 0.65, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.36,
        delay: (index % 5) * 0.035,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <article>
        <div className="member-card">
          {hasDetails && (
            <button
              ref={button}
              type="button"
              className="member-toggle"
              aria-label={`Profile details for ${name}`}
              aria-expanded={open}
              aria-controls={detailsId}
              onFocus={(event) => {
                if (event.currentTarget.matches(":focus-visible"))
                  setOpen(true);
              }}
              onClick={(event) => {
                event.currentTarget.focus();
                setOpen((current) => !current);
              }}
            />
          )}
          <div className="member-portrait" aria-hidden="true">
            <span>{initials}</span>
            {image && (
              <img
                key={image}
                src={image}
                alt=""
                loading="lazy"
                decoding="async"
                onError={(event) => {
                  event.currentTarget.hidden = true;
                }}
              />
            )}
          </div>
          <div id={detailsId} className="member-details" aria-hidden={!open}>
            <div>
              {branch && <p className="member-branch">{branch}</p>}
              {(linkedIn || facebook || mobile) && (
                <div className="member-contacts">
                  {linkedIn && (
                    <a
                      tabIndex={open ? 0 : -1}
                      href={linkedIn}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${name} on LinkedIn`}
                    >
                      <FaLinkedin />
                    </a>
                  )}
                  {facebook && (
                    <a
                      tabIndex={open ? 0 : -1}
                      href={facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${name} on Facebook`}
                    >
                      <FaFacebook />
                    </a>
                  )}
                  {mobile && (
                    <a
                      tabIndex={open ? 0 : -1}
                      href={`tel:${mobile}`}
                      aria-label={`Call ${name}`}
                    >
                      <FaPhoneAlt size={16} />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="member-caption">
          <h3>{name}</h3>
          {designation && <p className="member-role">{designation}</p>}
        </div>
      </article>
    </motion.li>
  );
}
