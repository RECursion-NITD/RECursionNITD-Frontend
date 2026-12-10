import React, { useEffect, useState } from "react";
/* eslint-disable */
import { Link } from "react-router-dom";
import { Avatar } from "@chakra-ui/react";
import profile from "../../assets/images/profile.png";
import { getUserProfile } from "../../api/userInfo";
import { AiOutlineRight } from "react-icons/ai";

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

  const getYear = (created_at) => new Date(created_at).getFullYear();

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
      <div className="glass-card glass-card-hover rounded-2xl p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar
            src={profileImage || profile}
            name={interview.user.username}
            size="sm"
            border="1px solid rgba(88, 205, 255, 0.35)"
            className="shrink-0"
          />
          <div className="min-w-0">
            <div className="text-sm font-bold text-white group-hover:text-[#58CDFF] transition-colors truncate">
              {interview.company} Interview Experience {getYear(interview.created_at)}
            </div>
            <div className="text-xs text-slate-400 truncate">
              By {interview.user.username} · {getDate(interview.created_at)}
            </div>
          </div>
        </div>
        <AiOutlineRight className="text-slate-400 group-hover:text-[#58CDFF] shrink-0" />
      </div>
    </Link>
  );
};

export default IECard;
