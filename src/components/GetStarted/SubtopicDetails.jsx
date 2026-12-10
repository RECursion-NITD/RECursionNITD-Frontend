/* eslint-disable */
import {
  Text,
  Center,
  Image,
  useMediaQuery,
  Box,
  Badge,
  Button,
  Flex,
  Spinner,
  useToast,
} from "@chakra-ui/react";
import SyntaxHighlighter from "react-syntax-highlighter";
import { tomorrowNight } from "react-syntax-highlighter/dist/esm/styles/hljs";
import React, { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Link } from "react-router-dom";
import {
  FaArrowLeft,
  FaArrowRight,
  FaCheckCircle,
  FaCode,
  FaCopy,
  FaExternalLinkAlt,
  FaFileAlt,
} from "react-icons/fa";
import { getSubTopicDetails } from "../../api/getStarted";
import useContent from "../../hooks/useContent";
import "../Coding/coding.css";

function MarkdownContent({ text }) {
  if (!text) return null;
  return (
    <Box
      className="leading-relaxed text-slate-200 space-y-3"
      sx={{
        "& p": { marginBottom: "0.75rem", lineHeight: "1.75" },
        "& ul, & ol": { paddingLeft: "1.5rem", marginBottom: "0.75rem" },
        "& li": { marginBottom: "0.3rem", listStyleType: "disc" },
        "& code": {
          backgroundColor: "rgba(10, 15, 28, 0.85)",
          color: "#58CDFF",
          padding: "2px 6px",
          borderRadius: "4px",
          fontSize: "0.88em",
        },
        "& strong": { color: "#FFFFFF", fontWeight: "700" },
        "& h1, & h2, & h3": {
          color: "#FFFFFF",
          fontWeight: "700",
          marginTop: "1rem",
          marginBottom: "0.5rem",
        },
      }}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
    </Box>
  );
}

function CodeBlock({ code }) {
  const toast = useToast();
  if (!code) return null;

  const handleCopy = () => {
    navigator.clipboard?.writeText(code);
    toast({
      title: "Code copied",
      status: "info",
      duration: 1500,
      isClosable: true,
    });
  };

  return (
    <Box
      position="relative"
      rounded="xl"
      overflow="hidden"
      border="1px solid rgba(255,255,255,0.12)"
    >
      <Button
        size="xs"
        position="absolute"
        top={2}
        right={2}
        zIndex={2}
        leftIcon={<FaCopy />}
        onClick={handleCopy}
        bg="whiteAlpha.200"
        color="white"
        _hover={{ bg: "whiteAlpha.300" }}
      >
        Copy
      </Button>
      <SyntaxHighlighter
        language="cpp"
        style={tomorrowNight}
        customStyle={{
          margin: 0,
          padding: "1rem",
          paddingTop: "2.2rem",
          fontSize: "0.88rem",
          borderRadius: "10px",
          background: "rgba(8, 12, 24, 0.85)",
        }}
      >
        {code}
      </SyntaxHighlighter>
    </Box>
  );
}

function SafeImage({ src }) {
  const [hidden, setHidden] = useState(false);
  if (!src || hidden) return null;
  return (
    <Center>
      <Image
        src={src}
        alt=""
        rounded="12px"
        maxH="auto"
        maxW="450px"
        width="100%"
        border="1px solid rgba(255,255,255,0.1)"
        onError={() => setHidden(true)}
      />
    </Center>
  );
}

const difficultyColors = {
  Easy: "green",
  Medium: "yellow",
  Hard: "red",
};

const SubtopicDetails = ({ subtopicId }) => {
  const { contents, subTopicSelected } = useContent();
  const activeId = subtopicId || subTopicSelected;
  const [subtopic, setSubtopic] = useState(null);
  const [loadingSub, setLoadingSub] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [isMobile] = useMediaQuery("(max-width: 768px)");

  useEffect(() => {
    if (!activeId) return;
    let mounted = true;
    setLoadingSub(true);
    setErrorMsg("");
    getSubTopicDetails(activeId)
      .then((res) => {
        if (mounted) {
          setSubtopic(res);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      })
      .catch((err) => {
        console.error("Failed to fetch subtopic:", err);
        if (mounted) setErrorMsg("Could not load this subtopic.");
      })
      .finally(() => {
        if (mounted) setLoadingSub(false);
      });
    return () => {
      mounted = false;
    };
  }, [activeId]);

  const { prevSub, nextSub } = useMemo(() => {
    const flat = [];
    (contents || []).forEach((lvl) => {
      (lvl.topic || []).forEach((t) => {
        (t.subtopic || []).forEach((s) => {
          flat.push({ id: s.id, title: s.sub_topic });
        });
      });
    });
    const idx = flat.findIndex((item) => String(item.id) === String(activeId));
    return {
      prevSub: idx > 0 ? flat[idx - 1] : null,
      nextSub: idx >= 0 && idx < flat.length - 1 ? flat[idx + 1] : null,
    };
  }, [contents, activeId]);

  if (loadingSub) {
    return (
      <Flex
        justify="center"
        align="center"
        minH="60vh"
        className={isMobile ? "w-full mt-[8vh]" : "flex-1 min-w-0 mt-[5vh]"}
      >
        <Spinner size="xl" color="#58CDFF" />
      </Flex>
    );
  }

  if (errorMsg) {
    return (
      <Box
        className={
          isMobile
            ? "text-white w-[100vw] mt-[8vh] p-6"
            : "text-white flex-1 min-w-0 mt-[5vh] p-8"
        }
      >
        <Box p={5} className="glass-panel" borderRadius="xl">
          <Text fontWeight="bold" color="red.300">
            {errorMsg}
          </Text>
          <Link to="/get_started">
            <Button mt={4} size="sm" colorScheme="cyan">
              Back to Curriculum
            </Button>
          </Link>
        </Box>
      </Box>
    );
  }

  return (
    <div
      className={
        isMobile
          ? "coding-scope text-white w-[100vw] mt-[4vh] p-5 pb-16"
          : "coding-scope sub text-white flex-1 min-w-0 mt-[2vh] p-8 pb-20 max-w-5xl mx-auto"
      }
    >
      {/* Breadcrumb */}
      <Flex align="center" wrap="wrap" gap={2} mb={3} fontSize="sm" color="gray.400">
        <Link to="/get_started" className="hover:text-[#58CDFF]">
          Getting Started
        </Link>
        {subtopic?.level_title && (
          <>
            <span>/</span>
            <span>
              Level {subtopic.level_number}: {subtopic.level_title}
            </span>
          </>
        )}
        {subtopic?.topic_title && (
          <>
            <span>/</span>
            <span className="text-[#58CDFF]">{subtopic.topic_title}</span>
          </>
        )}
      </Flex>

      <Flex
        justify="space-between"
        align={{ base: "flex-start", md: "center" }}
        direction={{ base: "column", md: "row" }}
        gap={3}
      >
        <div className="gradient-heading text-3xl md:text-5xl font-head font-extrabold">
          {subtopic?.sub_topic}
        </div>
        {subtopic?.problems?.length > 0 && (
          <a href="#module-problems">
            <Button
              size="sm"
              leftIcon={<FaCode />}
              className="glass-btn-outline"
              bg="rgba(88, 205, 255, 0.14)"
              color="#58CDFF"
              border="1px solid rgba(88, 205, 255, 0.4)"
              borderRadius="xl"
              _hover={{ bg: "rgba(88, 205, 255, 0.25)" }}
            >
              {subtopic.problems.length} Coding Challenge
              {subtopic.problems.length > 1 ? "s" : ""}
            </Button>
          </a>
        )}
      </Flex>

      {/* Notes Content */}
      <div className="pt-8 space-y-5">
        {subtopic?.note?.map((item, idx) => (
          <Box key={item.id ?? idx}>
            {item?.Description && item?.Image1 && (
              <div className="glass-card rounded-2xl flex flex-col lg:flex-row gap-5 p-5 sm:p-6">
                <Box flex="1">
                  <MarkdownContent text={item?.Description} />
                </Box>
                <Box flex="1">
                  <SafeImage src={item?.Image1} />
                </Box>
              </div>
            )}

            {item?.Description && item?.Image2 && !item?.Image1 && (
              <div className="glass-card rounded-2xl flex flex-col lg:flex-row gap-5 p-5 sm:p-6">
                <Box flex="1">
                  <SafeImage src={item?.Image2} />
                </Box>
                <Box flex="1">
                  <MarkdownContent text={item?.Description} />
                </Box>
              </div>
            )}

            {item?.Image1 && item?.Image2 && !item?.Description && (
              <div className="glass-card rounded-2xl flex flex-col lg:flex-row gap-5 p-5 sm:p-6">
                <Box flex="1">
                  <SafeImage src={item?.Image1} />
                </Box>
                <Box flex="1">
                  <SafeImage src={item?.Image2} />
                </Box>
              </div>
            )}

            {item?.Description && item?.Code_snippet && (
              <div className="glass-card rounded-2xl flex flex-col lg:flex-row gap-5 p-5 sm:p-6">
                <Box flex="1" minW={0}>
                  <CodeBlock code={item?.Code_snippet} />
                </Box>
                <Box flex="1" minW={0}>
                  <MarkdownContent text={item?.Description} />
                </Box>
              </div>
            )}

            {item?.Image1 && item?.Code_snippet && !item?.Description && (
              <div className="glass-card rounded-2xl flex flex-col lg:flex-row gap-5 p-5 sm:p-6">
                <Box flex="1" minW={0}>
                  <CodeBlock code={item?.Code_snippet} />
                </Box>
                <Box flex="1">
                  <SafeImage src={item?.Image1} />
                </Box>
              </div>
            )}

            {!item.Code_snippet &&
              !item.Image1 &&
              !item.Image2 &&
              item?.Description && (
                <Box className="glass-card rounded-2xl p-5 sm:p-6">
                  <MarkdownContent text={item?.Description} />
                </Box>
              )}

            {!item.Code_snippet &&
              item.Image1 &&
              !item.Image2 &&
              !item?.Description && (
                <Box className="glass-card rounded-2xl p-5">
                  <SafeImage src={item?.Image1} />
                </Box>
              )}

            {item.Code_snippet &&
              !item.Image1 &&
              !item.Image2 &&
              !item?.Description && (
                <Box>
                  <CodeBlock code={item?.Code_snippet} />
                </Box>
              )}
          </Box>
        ))}
      </div>

      {/* Resources & Practice Links */}
      {subtopic?.file?.length > 0 && (
        <Box mt={8} p={6} borderRadius="20px" className="glass-panel">
          <Flex align="center" gap={2} mb={4}>
            <FaFileAlt color="#58CDFF" />
            <Text fontSize="xl" fontWeight="bold">
              Resources &amp; Reference Links
            </Text>
          </Flex>
          <Flex direction="column" gap={4}>
            {subtopic.file.map((f, fIdx) => (
              <Box key={f.id ?? fIdx} pb={3} borderBottom="1px solid rgba(255,255,255,0.08)">
                {f.heading && (
                  <Text fontWeight="semibold" color="gray.200" mb={2}>
                    {f.heading}
                  </Text>
                )}
                {f.upload && (
                  <a
                    href={f.upload}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-[#58CDFF] hover:underline mb-2"
                  >
                    Download Attachment <FaExternalLinkAlt size={11} />
                  </a>
                )}
                <Flex wrap="wrap" gap={2.5}>
                  {f.link?.map((lk, lIdx) =>
                    [1, 2, 3, 4].map((num) => {
                      const label = lk[`link${num}`];
                      const url = lk[`url_link${num}`];
                      if (!url) return null;
                      return (
                        <a
                          key={`${lIdx}-${num}`}
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="glass-pill inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg text-[#58CDFF] hover:border-[#58CDFF] transition"
                        >
                          {label || url}
                          <FaExternalLinkAlt size={10} />
                        </a>
                      );
                    })
                  )}
                </Flex>
              </Box>
            ))}
          </Flex>
        </Box>
      )}

      {/* Module Coding Challenges */}
      {subtopic?.problems?.length > 0 && (
        <Box
          id="module-problems"
          mt={8}
          p={6}
          borderRadius="20px"
          className="glass-panel"
          borderColor="rgba(88, 205, 255, 0.3)"
        >
          <Flex align="center" justify="space-between" wrap="wrap" gap={3} mb={4}>
            <Flex align="center" gap={2.5}>
              <FaCode color="#58CDFF" size={20} />
              <Text fontSize="xl" fontWeight="bold">
                Practice Coding Challenges
              </Text>
            </Flex>
            <Link to="/practice" className="text-xs text-[#58CDFF] hover:underline">
              View All Problems →
            </Link>
          </Flex>

          <Flex direction="column" gap={3}>
            {subtopic.problems.map((prob) => (
              <Flex
                key={prob.id}
                align={{ base: "flex-start", sm: "center" }}
                justify="space-between"
                direction={{ base: "column", sm: "row" }}
                gap={3}
                p={4}
                borderRadius="14px"
                className="glass-card glass-card-hover"
              >
                <Box>
                  <Flex align="center" gap={2.5} wrap="wrap">
                    {prob.is_solved && (
                      <FaCheckCircle color="#22C55E" title="Solved" />
                    )}
                    <Text fontWeight="bold" fontSize="md" color="white">
                      {prob.title}
                    </Text>
                    <Badge colorScheme={difficultyColors[prob.difficulty] || "gray"}>
                      {prob.difficulty}
                    </Badge>
                  </Flex>
                  <Text fontSize="xs" color="gray.400" mt={1}>
                    {prob.sample_count} example · {prob.hidden_count} hidden testcases ·{" "}
                    {prob.time_limit_ms} ms
                  </Text>
                </Box>
                <Link to={`/practice/${prob.slug}`}>
                  <Button
                    size="sm"
                    className="glass-btn-primary"
                    bg="linear-gradient(135deg, #58CDFF 0%, #34AAFF 100%)"
                    color="#04111D"
                    fontWeight="bold"
                    borderRadius="xl"
                    rightIcon={<FaArrowRight />}
                    _hover={{ filter: "brightness(1.08)" }}
                  >
                    {prob.is_solved ? "Solve Again" : "Solve Problem"}
                  </Button>
                </Link>
              </Flex>
            ))}
          </Flex>
        </Box>
      )}

      {/* Prev / Next Navigation */}
      {(prevSub || nextSub) && (
        <Flex
          justify="space-between"
          align="center"
          mt={10}
          pt={6}
          borderTop="1px solid rgba(255,255,255,0.1)"
          gap={4}
          wrap="wrap"
        >
          {prevSub ? (
            <Link to={`/get_started/${prevSub.id}`}>
              <Button
                leftIcon={<FaArrowLeft />}
                className="glass-btn-outline"
                variant="outline"
                borderRadius="xl"
              >
                Prev: {prevSub.title}
              </Button>
            </Link>
          ) : (
            <Box />
          )}
          {nextSub && (
            <Link to={`/get_started/${nextSub.id}`}>
              <Button
                rightIcon={<FaArrowRight />}
                className="glass-btn-primary"
                bg="linear-gradient(135deg, #58CDFF 0%, #34AAFF 100%)"
                color="#04111D"
                borderRadius="xl"
              >
                Next: {nextSub.title}
              </Button>
            </Link>
          )}
        </Flex>
      )}
    </div>
  );
};

export default SubtopicDetails;
