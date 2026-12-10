import React, { useEffect, useMemo, useState } from "react";
import {
  Flex,
  Heading,
  Text,
  Container,
  Button,
  Collapse,
  Box,
  IconButton,
  Input,
  InputGroup,
  InputLeftElement,
  Badge,
  useMediaQuery,
} from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { ChevronDownIcon, ChevronUpIcon, SearchIcon } from "@chakra-ui/icons";
import { motion, AnimatePresence } from "framer-motion";
import { FaCode, FaBookOpen, FaArrowRight, FaFlask } from "react-icons/fa";
import { getContents } from "../../api/getStarted";
import useLoading from "../../hooks/useLoading";
import Loader from "../Loader";

const darkenColor = (hex, amount) => {
  if (!hex) return "#1e293b";
  let color = hex.startsWith("#") ? hex.slice(1) : hex;
  const num = parseInt(color, 16);
  if (Number.isNaN(num)) return "#1e293b";

  let r = (num >> 16) - amount;
  let g = ((num >> 8) & 0x00ff) - amount;
  let b = (num & 0x0000ff) - amount;

  r = r < 0 ? 0 : r;
  g = g < 0 ? 0 : g;
  b = b < 0 ? 0 : b;

  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
};

const ContentsPage = () => {
  const [contents, setContents] = useState(null);
  const { loading, setLoading } = useLoading();
  const [visibleContainer, setVisibleContainer] = useState(0);
  const [reduceContainerSize, setReduceContainerSize] = useState(true);
  const [openTopic, setOpenTopic] = useState("level0_topic0");
  const [activeTrack, setActiveTrack] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [isMobile] = useMediaQuery("(max-width: 1013px)");

  const toggleVisibility = (index) => {
    setVisibleContainer(visibleContainer === index ? null : index);
    setReduceContainerSize((prevState) =>
      prevState && visibleContainer === index ? false : true
    );
  };

  const toggleTopic = (levelIndex, topicIndex) => {
    const newOpenTopic = `level${levelIndex}_topic${topicIndex}`;
    setOpenTopic((prev) => (prev === newOpenTopic ? "" : newOpenTopic));
  };

  useEffect(() => {
    setLoading(true);
    getContents()
      .then((result) => {
        setContents(result);
        setErrorMsg("");
      })
      .catch((err) => {
        console.error("Failed to fetch learning contents:", err);
        setErrorMsg("Unable to load curriculum right now. Please try again shortly.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const firstSubtopicId = useMemo(() => {
    for (const lvl of contents || []) {
      for (const t of lvl.topic || []) {
        if (t.subtopic?.length > 0) return t.subtopic[0].id;
      }
    }
    return 21;
  }, [contents]);

  const filteredContents = useMemo(() => {
    if (!contents) return [];
    if (activeTrack === "dsa") {
      return contents.filter((l) => Number(l.Number) < 11);
    }
    if (activeTrack === "cscore") {
      return contents.filter((l) => Number(l.Number) >= 11);
    }
    return contents;
  }, [contents, activeTrack]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !contents) return [];
    const matches = [];
    contents.forEach((lvl) => {
      lvl.topic?.forEach((t) => {
        t.subtopic?.forEach((s) => {
          const hay = `${lvl.Level_title} ${t.Topic_title} ${s.sub_topic}`.toLowerCase();
          if (hay.includes(q)) {
            matches.push({
              id: s.id,
              subTopic: s.sub_topic,
              topicTitle: t.Topic_title,
              levelNumber: lvl.Number,
              levelTitle: lvl.Level_title,
              problemCount: s.problem_count || 0,
            });
          }
        });
      });
    });
    return matches;
  }, [searchQuery, contents]);

  if (loading) {
    return <Loader />;
  }

  return (
    <Flex
      minHeight="92vh"
      margin={0}
      padding={{ base: "15px", md: "24px" }}
      mt="8vh"
      width="100%"
      textColor="white"
      flexDirection="column"
      background="transparent"
      paddingBottom={"60px"}
    >
      <Flex
        direction={{ base: "column", lg: "row" }}
        align={{ base: "stretch", lg: "center" }}
        justify="space-between"
        gap={5}
        maxW="1400px"
        w="100%"
        mx="auto"
        mt="2vh"
      >
        <Container
          textAlign="left"
          maxW="900px"
          m={0}
          padding="15px"
          borderRadius="8px"
        >
          <Heading fontSize={{ base: "28px", md: "36px" }}>
            Getting Started &amp; Learning Modules
          </Heading>
          <p
            className="text-gray-200 font-sub italic"
            style={{
              fontWeight: "bold",
              marginTop: "0.5em",
              marginBottom: "1em",
            }}
          >
            The best way to learn is to get started
          </p>
          <Text textAlign="left" color="gray.300" lineHeight="1.7">
            Whether you&apos;re a beginner or preparing for SWE interviews, explore structured
            levels from C++ fundamentals, STL, Trees &amp; DP to CS Core foundations (OS,
            DBMS &amp; SQL, Computer Networks, OOP &amp; System Design) — paired with
            diagrams, in-browser coding challenges, and interactive hands-on labs.
          </Text>
        </Container>

        <Flex direction={{ base: "column", sm: "row", lg: "column" }} gap={3} shrink={0}>
          <Link to={`/get_started/${firstSubtopicId}`}>
            <Button
              w="100%"
              px={6}
              py={6}
              height="fit-content"
              leftIcon={<FaBookOpen />}
              background="linear-gradient(180deg, #00A5EC 0%, #007BEC 100%)"
              _hover={{
                background: "linear-gradient(180deg, #2d88dd 0%, #027ee8 100%)",
              }}
              color="#FFFFFF"
            >
              Take me to the articles 
            </Button>
          </Link>
          <Link to="/practice">
            <Button
              w="100%"
              px={6}
              py={5}
              height="fit-content"
              leftIcon={<FaCode />}
              rightIcon={<FaArrowRight />}
              variant="outline"
              borderColor="#58CDFF"
              color="#58CDFF"
              _hover={{ bg: "rgba(88, 205, 255, 0.14)" }}
            >
              Open Coding Arena
            </Button>
          </Link>
          <Link to="/labs">
            <Button
              w="100%"
              px={6}
              py={5}
              height="fit-content"
              leftIcon={<FaFlask />}
              rightIcon={<FaArrowRight />}
              variant="outline"
              borderColor="#34D399"
              color="#34D399"
              _hover={{ bg: "rgba(52, 211, 153, 0.14)" }}
            >
              Interactive CS Labs
            </Button>
          </Link>
        </Flex>
      </Flex>

      {/* Quick Topic Search */}
      <Box maxW="1400px" w="100%" mx="auto" mt={6} px={{ base: 0, md: 3 }}>
        <InputGroup maxW="520px">
          <InputLeftElement pointerEvents="none">
            <SearchIcon color="gray.400" />
          </InputLeftElement>
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search any topic or subtopic (e.g. Binary Search, DSU, Knapsack, Trie)..."
            bg="gray.900"
            borderColor="whiteAlpha.200"
            _focus={{ borderColor: "#58CDFF" }}
          />
        </InputGroup>

        {searchQuery.trim() !== "" && (
          <Box
            mt={3}
            p={4}
            bg="gray.900"
            borderRadius="10px"
            border="1px solid"
            borderColor="whiteAlpha.200"
          >
            <Text fontSize="sm" color="gray.400" mb={3}>
              {searchResults.length} matching subtopic{searchResults.length === 1 ? "" : "s"}
            </Text>
            {searchResults.length === 0 ? (
              <Text fontSize="sm" color="gray.500">
                No topics matched &ldquo;{searchQuery}&rdquo;.
              </Text>
            ) : (
              <Flex wrap="wrap" gap={2.5}>
                {searchResults.map((item) => (
                  <Link key={item.id} to={`/get_started/${item.id}`}>
                    <Box
                      px={3.5}
                      py={2}
                      bg="gray.800"
                      borderRadius="8px"
                      border="1px solid"
                      borderColor="whiteAlpha.200"
                      _hover={{ borderColor: "#58CDFF", bg: "gray.700" }}
                      transition="all 0.15s"
                    >
                      <Text fontSize="xs" color="#58CDFF" fontWeight="bold">
                        L{item.levelNumber} · {item.topicTitle}
                      </Text>
                      <Flex align="center" gap={2}>
                        <Text fontSize="sm" fontWeight="semibold" color="white">
                          {item.subTopic}
                        </Text>
                        {item.problemCount > 0 && (
                          <Badge colorScheme="cyan" fontSize="0.65rem">
                            {item.problemCount}Q
                          </Badge>
                        )}
                      </Flex>
                    </Box>
                  </Link>
                ))}
              </Flex>
            )}
          </Box>
        )}
      </Box>

      {errorMsg && (
        <Box maxW="900px" mx="auto" mt={6} p={4} bg="red.900" borderRadius="md">
          <Text>{errorMsg}</Text>
        </Box>
      )}

      {/* Track Switcher Tabs */}
      {contents?.length > 0 && (
        <Flex
          maxW="1400px"
          w="100%"
          mx="auto"
          mt={6}
          px={{ base: 0, md: 3 }}
          gap={2.5}
          wrap="wrap"
          align="center"
        >
          {[
            { key: "all", label: `All Levels (${contents.length})` },
            { key: "dsa", label: "DSA & Competitive Track (L0–L10)" },
            { key: "cscore", label: "CS Core & SWE Track (OS · DBMS · CN · SysDesign)" },
          ].map((tab) => {
            const active = activeTrack === tab.key;
            return (
              <Button
                key={tab.key}
                size="sm"
                onClick={() => {
                  setActiveTrack(tab.key);
                  setVisibleContainer(0);
                  setOpenTopic("level0_topic0");
                }}
                bg={active ? "#58CDFF" : "gray.900"}
                color={active ? "black" : "gray.200"}
                fontWeight={active ? "bold" : "medium"}
                border="1px solid"
                borderColor={active ? "#58CDFF" : "whiteAlpha.200"}
                _hover={{ bg: active ? "#34AAFF" : "gray.700" }}
              >
                {tab.label}
              </Button>
            );
          })}
        </Flex>
      )}

      {/* Level Strips (Mobile vs Desktop) */}
      {isMobile ? (
        filteredContents?.length > 0 && (
          <Flex flexDirection="column" alignItems="center" marginTop="1.5em">
            {filteredContents.map((level, levelIndex) => (
              <React.Fragment key={level.Number ?? levelIndex}>
                <Container
                  width="95vw"
                  maxW="95vw"
                  style={{
                    background: `#${level.Color}`,
                    color: "#F4FBFF",
                    margin: "0",
                    padding: "1em",
                    cursor: "pointer",
                  }}
                  onClick={() => toggleVisibility(levelIndex)}
                >
                  <Text fontSize="2xl" fontWeight="bold" textAlign="center" color="#10344F">
                    {level.Level_title}
                  </Text>
                </Container>
                <AnimatePresence>
                  {visibleContainer === levelIndex && (
                    <motion.div
                      key={`mob-${level.Number ?? levelIndex}`}
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      style={{
                        width: "95vw",
                        background: `#${level.Color}`,
                        color: "#F4FBFF",
                        margin: "0",
                        padding: "1em",
                        overflow: "hidden",
                        position: "relative",
                        zIndex: 1,
                      }}
                    >
                      {level?.topic?.map((topic, topicIndex) => (
                        <Box key={topic.id ?? topicIndex} marginY="5px">
                          <Flex alignItems="center">
                            <IconButton
                              size="sm"
                              background={`#${level.Color}`}
                              color="#10344F"
                              _hover={{
                                background: darkenColor(`#${level.Color}`, 40),
                                color: "#fff",
                              }}
                              icon={
                                openTopic === `level${levelIndex}_topic${topicIndex}` ? (
                                  <ChevronUpIcon />
                                ) : (
                                  <ChevronDownIcon />
                                )
                              }
                              onClick={() => toggleTopic(levelIndex, topicIndex)}
                              aria-label="Toggle topic"
                            />
                            <Box
                              as="button"
                              onClick={() => toggleTopic(levelIndex, topicIndex)}
                              _hover={{ cursor: "pointer" }}
                              padding="10px"
                              textAlign="left"
                            >
                              <Text fontSize="md" fontWeight="bold" color="#10344F">
                                {topic.Topic_title}
                              </Text>
                            </Box>
                          </Flex>
                          <Collapse in={openTopic === `level${levelIndex}_topic${topicIndex}`}>
                            {topic?.subtopic?.map((subtopic, subtopicIndex) => (
                              <Box
                                key={subtopic.id ?? subtopicIndex}
                                width="92%"
                                marginLeft="1.5em"
                                padding="4px 8px"
                                borderRadius="8px"
                                _hover={{
                                  background: darkenColor(`#${level.Color}`, 40),
                                }}
                              >
                                <Link to={`/get_started/${subtopic.id}`}>
                                  <Flex align="center" justify="space-between" gap={2}>
                                    <Text color="#10344F" fontWeight="bold" fontSize="sm">
                                      • {subtopic.sub_topic}
                                    </Text>
                                    {subtopic.problem_count > 0 && (
                                      <Badge colorScheme="blackAlpha" fontSize="0.65rem">
                                        {subtopic.problem_count}Q
                                      </Badge>
                                    )}
                                  </Flex>
                                </Link>
                              </Box>
                            ))}
                          </Collapse>
                        </Box>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </React.Fragment>
            ))}
          </Flex>
        )
      ) : (
        filteredContents?.length > 0 && (
          <Box maxW="100%" overflowX="auto" px={{ base: 2, md: 4 }} pb={3} marginTop="1.5em">
            <Flex
              flexDirection="row"
              flexWrap="nowrap"
              justifyContent={filteredContents.length <= 6 ? "center" : "flex-start"}
              width="max-content"
              minW="100%"
            >
              {filteredContents.map((level, levelIndex) => (
                <React.Fragment key={level.Number ?? levelIndex}>
                  <Container
                    width={reduceContainerSize ? "5vw" : "7.2vw"}
                    minW="62px"
                    flexShrink={0}
                    height="650px"
                  style={{
                    background: `#${level.Color}`,
                    color: "#10344F",
                    margin: "0",
                    padding: "1em",
                    cursor: "pointer",
                  }}
                  onClick={() => toggleVisibility(levelIndex)}
                >
                  <Text
                    fontSize="xl"
                    fontWeight="bold"
                    style={{
                      transform: "rotate(90deg)",
                      transformOrigin: "center center",
                      whiteSpace: "nowrap",
                      textOrientation: "upright",
                      marginTop: "10em",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {level.Level_title}
                  </Text>
                </Container>
                <AnimatePresence>
                  {visibleContainer === levelIndex && (
                    <motion.div
                      key={`desk-${level.Number ?? levelIndex}`}
                      initial={{ width: 0 }}
                      animate={{ width: "370px" }}
                      exit={{ width: 0 }}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      style={{
                        height: "650px",
                        background: `#${level.Color}`,
                        color: "#10344F",
                        margin: "0",
                        padding: "1em",
                        overflowY: "auto",
                        overflowX: "hidden",
                        position: "relative",
                        zIndex: 1,
                      }}
                    >
                      <Text fontSize="xs" fontWeight="bold" opacity={0.75} mb={2} px={2}>
                        LEVEL {level.Number} · {level.Level_title}
                      </Text>
                      {level?.topic?.map((topic, topicIndex) => (
                        <Box key={topic.id ?? topicIndex} marginY="4px">
                          <Flex alignItems="center">
                            <IconButton
                              size="sm"
                              background={`#${level.Color}`}
                              color="#10344F"
                              _hover={{
                                background: darkenColor(`#${level.Color}`, 40),
                                color: "#fff",
                              }}
                              icon={
                                openTopic === `level${levelIndex}_topic${topicIndex}` ? (
                                  <ChevronUpIcon />
                                ) : (
                                  <ChevronDownIcon />
                                )
                              }
                              onClick={() => toggleTopic(levelIndex, topicIndex)}
                              aria-label="Toggle topic"
                            />
                            <Box
                              as="button"
                              onClick={() => toggleTopic(levelIndex, topicIndex)}
                              _hover={{ cursor: "pointer" }}
                              padding="10px"
                              textAlign="left"
                            >
                              <Text fontSize="md" fontWeight="bold" color="#10344F">
                                {topic.Topic_title}
                              </Text>
                            </Box>
                          </Flex>
                          <Collapse in={openTopic === `level${levelIndex}_topic${topicIndex}`}>
                            {topic?.subtopic?.map((subtopic, subtopicIndex) => (
                              <Box
                                key={subtopic.id ?? subtopicIndex}
                                width="90%"
                                marginLeft="2.2em"
                                padding="4px 8px"
                                borderRadius="8px"
                                _hover={{
                                  background: darkenColor(`#${level.Color}`, 35),
                                }}
                              >
                                <Link to={`/get_started/${subtopic.id}`}>
                                  <Flex align="center" justify="space-between" gap={2}>
                                    <Text color="#10344F" fontWeight="bold" fontSize="sm">
                                      • {subtopic.sub_topic}
                                    </Text>
                                    {subtopic.problem_count > 0 && (
                                      <Badge colorScheme="blackAlpha" fontSize="0.65rem">
                                        {subtopic.problem_count}Q
                                      </Badge>
                                    )}
                                  </Flex>
                                </Link>
                              </Box>
                            ))}
                          </Collapse>
                        </Box>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </React.Fragment>
            ))}
            </Flex>
          </Box>
        )
      )}
    </Flex>
  );
};

export default ContentsPage;
