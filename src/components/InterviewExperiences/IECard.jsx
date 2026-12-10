import React, { useEffect, useState } from "react";
import { getUserProfile } from "../../api/userInfo";
/* eslint-disable */
import { Link } from "react-router-dom";
import { Avatar } from "@chakra-ui/react";
import profile from "../../assets/images/default_profile.png";
import { FaArrowRight } from "react-icons/fa";

const IECard = ({ interview }) => {
  const [profileImage, setProfileImage] = useState(null);

  useEffect(() => {
    const fetchProfileImage = async () => {
      try {
        if (interview.user.username) {
          const data = await getUserProfile(interview.user.username);
          setProfileImage(data.image);
        }
      } catch (error) {
        console.error("Error fetching profile image:", error);
      }
    };
    fetchProfileImage();
  }, [interview.user.username]);

  const getYear = (created_at) => {
    return new Date(created_at).getFullYear();
  };

  const getDate = (created_at) => {
    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    const date = new Date(created_at);
    return `${date.getDate()} ${monthNames[date.getMonth()]}, ${date.getFullYear()}`;
  };

  return (
    <Link to={`/experience/detail/${interview.id}`} className="block group">
      <div className="glass-card glass-card-hover rounded-2xl p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <Avatar
            src={profileImage || profile}
            name={interview.user.username}
            size="md"
            border="2px solid rgba(88, 205, 255, 0.4)"
            className="shrink-0"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h3 className="text-base sm:text-lg font-bold font-head text-white group-hover:text-[#58CDFF] transition-colors truncate">
                {interview.company} Interview Experience {getYear(interview.created_at)}
              </h3>
              {interview.role_Type && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#58CDFF]/15 text-[#58CDFF] border border-[#58CDFF]/30">
                  {interview.role_Type}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-400">
              Posted by <span className="text-slate-200 font-medium">{interview.user.username}</span> ·{" "}
              {getDate(interview.created_at)}
            </p>
          </div>
        </div>

        <FaArrowRight className="text-slate-400 group-hover:text-[#58CDFF] group-hover:translate-x-1 transition-all shrink-0" />
      </div>
    </Link>
  );
};

export default IECard;
