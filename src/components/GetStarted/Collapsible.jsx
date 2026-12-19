/* eslint-disable */
import React from "react";
import { motion } from "framer-motion";
import useContent from "../../hooks/useContent";
import { ChevronDownIcon, ChevronUpIcon } from "@chakra-ui/icons";
import { useNavigate } from "react-router-dom";

const Collapsible = ({ idx, item, setFullScreen }) => {
  const navigate = useNavigate();
  const {
    contents,
    levelSelected,
    setTopicSelected,
    topicSelected,
    subTopicSelected,
    setSubTopicSelected,
  } = useContent();

  function subTopicSelectionHandler(id) {
    setSubTopicSelected(id);
    setFullScreen(false);
    navigate(`/get_started/${id}`);
  }

  const variants = {
    closed: { height: "0px", overflow: "hidden" },
    open: { height: "fit-content" },
  };

  return (
    <motion.div
      className="pt-3 w-full"
      style={{
        display: idx === levelSelected ? "block" : "none",
      }}
      animate={idx === levelSelected ? "open" : "closed"}
      variants={variants}
    >
      {item.topic?.map((topic, topicIdx) => {
        const isTopicOpen = levelSelected === idx && topicSelected === topicIdx;
        return (
          <div key={topic.id ?? topicIdx}>
            <div className="flex justify-between items-start pr-2">
              <div
                onClick={() => {
                  setTopicSelected(topicIdx);
                  const firstSubId = contents?.[idx]?.topic?.[topicIdx]?.subtopic?.[0]?.id;
                  if (firstSubId) {
                    setSubTopicSelected(firstSubId);
                    navigate(`/get_started/${firstSubId}`);
                  }
                }}
                className="font-head font-semibold mx-0 text-sm pb-3 pl-5 cursor-pointer flex-1"
                style={{
                  color: isTopicOpen ? "#149ECA" : "#A5CCE8",
                }}
              >
                ⦿ <span style={{ marginRight: "4px" }} />
                {topic.Topic_title}
              </div>
              {isTopicOpen ? (
                <ChevronUpIcon className="ml-0 mr-2 mt-1 text-gray-400" />
              ) : (
                <ChevronDownIcon className="ml-0 mr-2 mt-1 text-gray-400" />
              )}
            </div>
            <motion.div
              style={{
                display: isTopicOpen ? "block" : "none",
              }}
              animate={isTopicOpen ? "open" : "closed"}
              variants={variants}
            >
              {topic.subtopic?.map((sub, subtopicIdx) => {
                const isActive = String(sub.id) === String(subTopicSelected);
                return (
                  <div
                    key={sub.id ?? subtopicIdx}
                    onClick={() => subTopicSelectionHandler(sub.id)}
                    className="font-head font-medium text-sm text-left pb-2.5 pl-10 pr-3 cursor-pointer flex items-center justify-between gap-2 transition hover:text-[#58CDFF]"
                    style={{
                      color: isActive ? "#58CDFF" : "#9BB8D3",
                      fontWeight: isActive ? 700 : 500,
                    }}
                  >
                    <span>
                      ○ <span style={{ marginRight: "4px" }} />
                      {sub.sub_topic}
                    </span>
                    {sub.problem_count > 0 && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#58CDFF]/15 text-[#58CDFF] shrink-0">
                        {sub.problem_count}Q
                      </span>
                    )}
                  </div>
                );
              })}
            </motion.div>
          </div>
        );
      })}
    </motion.div>
  );
};

export default Collapsible;
