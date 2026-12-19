/* eslint-disable */
import { IconButton } from "@chakra-ui/react";
import { useMediaQuery } from "@chakra-ui/react";
import React, { useEffect } from "react";
import { getContents } from "../../api/getStarted";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  HamburgerIcon,
  CloseIcon,
} from "@chakra-ui/icons";
import Collapsible from "./Collapsible";
import useContent from "../../hooks/useContent";
import { Link, useNavigate } from "react-router-dom";
import { FaCode } from "react-icons/fa";

const Sidebar = ({ subtopicId, isFullScreen, setFullScreen }) => {
  const [isMobile] = useMediaQuery("(max-width: 768px)");
  const navigate = useNavigate();
  const {
    contents,
    setContents,
    levelSelected,
    setLevelSelected,
    setTopicSelected,
    setSubTopicSelected,
  } = useContent();

  useEffect(() => {
    let active = true;
    async function fetchContents() {
      try {
        const result = await getContents();
        if (!active) return;
        setContents(result);

        let matched = false;
        result?.forEach((level, levelIdx) => {
          level.topic?.forEach((curr_topic, topicIdx) => {
            curr_topic.subtopic?.forEach((subTopic) => {
              if (String(subTopic.id) === String(subtopicId)) {
                setLevelSelected(levelIdx);
                setTopicSelected(topicIdx);
                setSubTopicSelected(subTopic.id);
                matched = true;
              }
            });
          });
        });

        if (!matched && result?.[0]?.topic?.[0]?.subtopic?.[0]?.id) {
          setLevelSelected(0);
          setTopicSelected(0);
          setSubTopicSelected(result[0].topic[0].subtopic[0].id);
        }
      } catch (err) {
        console.error("Failed to load learning contents:", err);
      }
    }
    fetchContents();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!contents || !subtopicId) return;
    contents.forEach((level, levelIdx) => {
      level.topic?.forEach((curr_topic, topicIdx) => {
        curr_topic.subtopic?.forEach((subTopic) => {
          if (String(subTopic.id) === String(subtopicId)) {
            setLevelSelected(levelIdx);
            setTopicSelected(topicIdx);
            setSubTopicSelected(subTopic.id);
          }
        });
      });
    });
  }, [subtopicId, contents]);

  const handleSelectLevel = (idx) => {
    setLevelSelected(idx);
    setTopicSelected(0);
    const firstSubId = contents?.[idx]?.topic?.[0]?.subtopic?.[0]?.id;
    if (firstSubId) {
      setSubTopicSelected(firstSubId);
      navigate(`/get_started/${firstSubId}`);
    }
  };

  const renderSidebarList = () => (
    <>
      <div className="px-4 mb-4 flex items-center justify-between gap-2">
        <Link
          to="/get_started"
          className="text-xs font-semibold text-slate-300 hover:text-[#58CDFF] transition"
        >
          ← All Modules
        </Link>
        <Link
          to="/practice"
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#58CDFF]/15 text-[#58CDFF] border border-[#58CDFF]/30 hover:bg-[#58CDFF]/25 transition"
        >
          <FaCode /> Practice Arena
        </Link>
      </div>
      {contents?.map((item, idx) => (
        <div key={item.Number ?? idx}>
          <div
            className="font-head pl-5 pr-3 mx-2 rounded-xl cursor-pointer flex justify-between items-center py-3 font-semibold text-sm transition-all"
            style={{
              backgroundColor:
                idx === levelSelected
                  ? "rgba(88, 205, 255, 0.16)"
                  : "rgba(255, 255, 255, 0.03)",
              border:
                idx === levelSelected
                  ? "1px solid rgba(88, 205, 255, 0.35)"
                  : "1px solid rgba(255, 255, 255, 0.05)",
              color: idx === levelSelected ? "#58CDFF" : "#94A3B8",
            }}
            onClick={() => handleSelectLevel(idx)}
          >
            <div className="flex items-center gap-2">
              <span className="text-xs opacity-75">L{item.Number}</span>
              <span>{item.Level_title}</span>
            </div>
            {idx === levelSelected ? <ChevronUpIcon /> : <ChevronDownIcon />}
          </div>
          <Collapsible
            key={`col-${item.Number ?? idx}`}
            idx={idx}
            item={item}
            setFullScreen={setFullScreen}
          />
          <div className="my-2 mx-4 border-t border-white/10" />
        </div>
      ))}
    </>
  );

  return isMobile ? (
    isFullScreen ? (
      <div
        className="w-full m-0 h-full fixed inset-0 top-[8vh] z-30 pt-3 pb-24 overflow-y-auto"
        style={{
          background: "rgba(8, 13, 25, 0.92)",
          backdropFilter: "blur(22px)",
          WebkitBackdropFilter: "blur(22px)",
        }}
      >
        <IconButton
          color="whitesmoke"
          display={{ base: "block", md: "none" }}
          icon={<CloseIcon />}
          aria-label="Close Menu"
          variant="ghost"
          ml={3}
          mb={2}
          onClick={() => setFullScreen((full) => !full)}
        />
        {renderSidebarList()}
      </div>
    ) : (
      <IconButton
        p="10px"
        color="whitesmoke"
        position="fixed"
        top="9vh"
        left="10px"
        zIndex={25}
        bg="rgba(13, 19, 34, 0.8)"
        backdropFilter="blur(12px)"
        border="1px solid rgba(255,255,255,0.15)"
        display={{ base: "block", md: "none" }}
        icon={<HamburgerIcon />}
        aria-label="Open Curriculum Menu"
        variant="solid"
        onClick={() => setFullScreen((full) => !full)}
      />
    )
  ) : (
    <div
      className="w-[290px] lg:w-[320px] shrink-0 m-0 h-[92vh] sticky top-[8vh] pt-6 pb-24 overflow-y-auto border-r border-white/10"
      style={{
        background: "rgba(10, 15, 28, 0.65)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
      }}
    >
      {renderSidebarList()}
    </div>
  );
};

export default Sidebar;
