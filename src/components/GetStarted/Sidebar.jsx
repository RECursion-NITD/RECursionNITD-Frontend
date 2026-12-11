/* eslint-disable */
import { IconButton, Badge } from "@chakra-ui/react";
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
          className="text-xs font-semibold text-gray-300 hover:text-primary transition"
        >
          ← All Modules
        </Link>
        <Link
          to="/practice"
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded bg-[#149ECA]/20 text-[#58CDFF] hover:bg-[#149ECA]/30 transition"
        >
          <FaCode /> Practice Arena
        </Link>
      </div>
      {contents?.map((item, idx) => (
        <div key={item.Number ?? idx}>
          <div
            className="font-head pl-6 rounded-r-xl cursor-pointer flex justify-between items-center pb-3 pt-3 font-semibold text-md text-secondaryText"
            style={{
              backgroundColor: idx === levelSelected ? "#19486A" : "#23272F",
              color: idx === levelSelected ? "#149ECA" : "#98A0B2",
            }}
            onClick={() => handleSelectLevel(idx)}
          >
            <div className="mx-0 flex items-center gap-2">
              <span className="text-xs opacity-75">L{item.Number}</span>
              <span>{item.Level_title}</span>
            </div>
            {idx === levelSelected ? (
              <ChevronUpIcon className="ml-0 mr-3" />
            ) : (
              <ChevronDownIcon className="ml-0 mr-3" />
            )}
          </div>
          <Collapsible
            key={`col-${item.Number ?? idx}`}
            idx={idx}
            item={item}
            setFullScreen={setFullScreen}
          />
          <hr
            style={{
              borderColor: "#343a46",
              width: "80%",
              margin: "auto",
              paddingTop: "5px",
            }}
          />
        </div>
      ))}
    </>
  );

  return isMobile ? (
    isFullScreen ? (
      <div className="w-full m-0 h-full fixed inset-0 top-[8vh] z-30 pt-3 pb-24 overflow-y-auto bg-surface">
        <IconButton
          color={"whitesmoke"}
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
        p={"10px"}
        margin={"5px"}
        color={"whitesmoke"}
        position={"fixed"}
        top={"9vh"}
        left={"8px"}
        zIndex={25}
        bg={"#23272F"}
        display={{ base: "block", md: "none" }}
        icon={<HamburgerIcon />}
        aria-label="Open Curriculum Menu"
        variant="solid"
        onClick={() => setFullScreen((full) => !full)}
      />
    )
  ) : (
    <div className="w-[290px] lg:w-[320px] shrink-0 m-0 h-[92vh] sticky top-[8vh] pt-6 pb-24 overflow-y-auto border-r border-white/10 bg-[#181B20]">
      {renderSidebarList()}
    </div>
  );
};

export default Sidebar;
