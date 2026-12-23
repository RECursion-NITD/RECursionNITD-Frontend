import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Badge,
  Button,
  Flex,
  Heading,
  Input,
  InputGroup,
  InputLeftElement,
  Progress,
  Select,
  Spinner,
  Text,
} from "@chakra-ui/react";
import { SearchIcon } from "@chakra-ui/icons";
import { Link } from "react-router-dom";
import {
  FaBookOpen,
  FaCheckCircle,
  FaCode,
  FaEdit,
  FaLock,
  FaPlay,
  FaPlus,
  FaRegCircle,
} from "react-icons/fa";
import { getProblems } from "../../api/coding";
import { getContents } from "../../api/getStarted";
import useAuth from "../../hooks/useAuth";
import { ROLES } from "../../utils/roles";
import "./coding.css";

const DIFFICULTY_STYLES = {
  Easy: { color: "#22C55E", bg: "rgba(34, 197, 94, 0.14)" },
  Medium: { color: "#F59E0B", bg: "rgba(245, 158, 11, 0.14)" },
  Hard: { color: "#EF4444", bg: "rgba(239, 68, 68, 0.14)" },
};

const PracticeArena = () => {
  const { user } = useAuth();
  const isAdmin = Number(user?.role) === ROLES.ADMIN;
  const [problems, setProblems] = useState([]);
  const [stats, setStats] = useState({ total: 0, easy: 0, medium: 0, hard: 0, solved: 0 });
  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [search, setSearch] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [selectedTopic, setSelectedTopic] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([getProblems(), getContents()])
      .then(([probRes, contentRes]) => {
        if (!active) return;
        setProblems(probRes.results || []);
        setStats(probRes.stats || { total: 0, easy: 0, medium: 0, hard: 0, solved: 0 });
        setLevels(contentRes || []);
        setErrorMsg("");
      })
      .catch((err) => {
        console.error("Failed to load coding problems:", err);
        if (active) setErrorMsg("Unable to load coding problems right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const topicOptions = useMemo(() => {
    const map = new Map();
    levels.forEach((lvl) => {
      if (selectedLevel !== "all" && String(lvl.Number) !== String(selectedLevel)) {
        return;
      }
      (lvl.topic || []).forEach((t) => {
        if (!map.has(String(t.id))) {
          map.set(String(t.id), t.Topic_title);
        }
      });
    });
    return Array.from(map.entries()).map(([id, title]) => ({ id, title }));
  }, [levels, selectedLevel]);

  const filteredProblems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return problems.filter((p) => {
      if (selectedLevel !== "all" && String(p.level_number) !== String(selectedLevel)) {
        return false;
      }
      if (selectedTopic !== "all" && String(p.topic_id) !== String(selectedTopic)) {
        return false;
      }
      if (selectedDifficulty !== "all" && p.difficulty !== selectedDifficulty) {
        return false;
      }
      if (selectedStatus === "solved" && !p.is_solved) return false;
      if (selectedStatus === "unsolved" && p.is_solved) return false;
      if (q) {
        const hay = `${p.title} ${p.topic_title || ""} ${p.subtopic_name || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [problems, search, selectedLevel, selectedTopic, selectedDifficulty, selectedStatus]);

  const solvedPct = stats.total > 0 ? Math.round((stats.solved / stats.total) * 100) : 0;

  return (
    <Box
      className="coding-scope"
      w="100%"
      m={0}
      minH="100vh"
      pt="calc(69px + 2rem)"
      pb={8}
      color="white"
      px={{ base: 4, md: 8 }}
    >
      <Box maxW="1300px" mx="auto">
        {/* Header */}
        <Box
          className="glass-panel relative overflow-hidden"
          borderRadius="24px"
          p={{ base: 5, md: 8 }}
          mb={7}
        >
          <Flex
            justify="space-between"
            align={{ base: "flex-start", lg: "center" }}
            direction={{ base: "column", lg: "row" }}
            gap={6}
          >
            <Box>
              <Flex align="center" gap={3.5} mb={2.5}>
                <Box
                  p={3}
                  rounded="16px"
                  bg="rgba(88, 205, 255, 0.14)"
                  border="1px solid rgba(88, 205, 255, 0.3)"
                  color="#58CDFF"
                  shrink={0}
                >
                  <FaCode size={22} />
                </Box>
                <Box>
                  <Text
                    fontSize="xs"
                    fontWeight="bold"
                    letterSpacing="0.22em"
                    color="#58CDFF"
                    textTransform="uppercase"
                    mb={1}
                  >
                    Interactive Judge · DSA &amp; CP
                  </Text>
                  <Heading
                    fontSize={{ base: "2xl", md: "4xl" }}
                    className="gradient-heading"
                    fontFamily="Montserrat"
                    lineHeight="1.1"
                  >
                    RECursion Coding Arena
                  </Heading>
                </Box>
              </Flex>
              <Text color="gray.300" maxW="700px" fontSize={{ base: "sm", md: "md" }}>
                Practice module-aligned DSA &amp; CP coding problems directly in your browser.
                Test against example cases with <b>Run</b>, and verify against{" "}
                <b>hidden testcases</b> with <b>Submit</b>.
              </Text>
              {isAdmin && (
                <Flex mt={4} gap={3} wrap="wrap">
                  <Link to="/practice/upload">
                    <Button
                      size="sm"
                      leftIcon={<FaPlus />}
                      className="glass-btn-primary"
                      borderRadius="xl"
                    >
                      Upload Problem
                    </Button>
                  </Link>
                </Flex>
              )}
            </Box>

            {/* Progress & Stats Card (matches Home stats card glow) */}
            <Box
              className="group relative glass-card glass-card-hover overflow-hidden"
              borderRadius="18px"
              p={4}
              minW={{ base: "100%", lg: "340px" }}
            >
              <Flex justify="space-between" align="center" mb={2}>
                <Text fontSize="sm" fontWeight="bold" color="gray.200">
                  {user ? "Your Solved Progress" : "Problem Set Overview"}
                </Text>
                <Text fontSize="sm" fontWeight="bold" color="#58CDFF">
                  {user ? `${stats.solved} / ${stats.total} Solved` : `${stats.total} Problems`}
                </Text>
              </Flex>
              <Progress
                value={user ? solvedPct : 0}
                size="sm"
                colorScheme="cyan"
                bg="whiteAlpha.100"
                borderRadius="full"
                mb={3}
              />
              <Flex justify="space-between" fontSize="xs">
                <Text color="#22C55E" fontWeight="semibold">
                  Easy: {stats.easy}
                </Text>
                <Text color="#F59E0B" fontWeight="semibold">
                  Medium: {stats.medium}
                </Text>
                <Text color="#EF4444" fontWeight="semibold">
                  Hard: {stats.hard}
                </Text>
              </Flex>
              {!user && (
                <Text fontSize="xs" color="gray.400" mt={2}>
                  <Link to="/login" className="text-[#58CDFF] hover:underline">
                    Log in
                  </Link>{" "}
                  to save your submissions &amp; track solved problems.
                </Text>
              )}
              <Box
                position="absolute"
                bottom="0"
                left="20px"
                right="20px"
                h="2px"
                bgGradient="linear(to-r, transparent, rgba(88, 205, 255, 0.6), transparent)"
                opacity={0.55}
                _groupHover={{ opacity: 1 }}
                transition="opacity 0.3s ease"
                pointerEvents="none"
              />
            </Box>
          </Flex>

          {/* Filters */}
          <Flex wrap="wrap" gap={3} mt={6} align="center">
            <InputGroup flex="1" minW="220px">
              <InputLeftElement pointerEvents="none">
                <SearchIcon color="gray.400" />
              </InputLeftElement>
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search problem or topic..."
                className="glass-input"
                borderRadius="xl"
              />
            </InputGroup>

            <Select
              w={{ base: "100%", sm: "230px" }}
              className="glass-input"
              borderRadius="xl"
              value={selectedLevel}
              onChange={(e) => {
                setSelectedLevel(e.target.value);
                setSelectedTopic("all");
              }}
            >
              <option value="all" style={{ background: "#0B1120" }}>
                All Modules / Levels
              </option>
              {levels.map((lvl) => (
                <option
                  key={lvl.Number}
                  value={lvl.Number}
                  style={{ background: "#0B1120" }}
                >
                  Level {lvl.Number}: {lvl.Level_title}
                </option>
              ))}
            </Select>

            <Select
              w={{ base: "48%", sm: "210px" }}
              className="glass-input"
              borderRadius="xl"
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
            >
              <option value="all" style={{ background: "#0B1120" }}>
                All Categories
              </option>
              {topicOptions.map((topic) => (
                <option
                  key={topic.id}
                  value={topic.id}
                  style={{ background: "#0B1120" }}
                >
                  {topic.title}
                </option>
              ))}
            </Select>

            <Select
              w={{ base: "48%", sm: "170px" }}
              className="glass-input"
              borderRadius="xl"
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
            >
              <option value="all" style={{ background: "#0B1120" }}>
                All Difficulty
              </option>
              <option value="Easy" style={{ background: "#0B1120" }}>
                Easy
              </option>
              <option value="Medium" style={{ background: "#0B1120" }}>
                Medium
              </option>
              <option value="Hard" style={{ background: "#0B1120" }}>
                Hard
              </option>
            </Select>

            {user && (
              <Select
                w={{ base: "48%", sm: "145px" }}
                className="glass-input"
                borderRadius="xl"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="all" style={{ background: "#0B1120" }}>
                  All Status
                </option>
                <option value="solved" style={{ background: "#0B1120" }}>
                  Solved
                </option>
                <option value="unsolved" style={{ background: "#0B1120" }}>
                  Unsolved
                </option>
              </Select>
            )}
          </Flex>
        </Box>

        {/* Problems List */}
        {loading ? (
          <Flex justify="center" py={20}>
            <Spinner size="xl" color="#58CDFF" />
          </Flex>
        ) : errorMsg ? (
          <Box p={6} className="glass-panel" borderRadius="20px">
            <Text color="red.300">{errorMsg}</Text>
          </Box>
        ) : filteredProblems.length === 0 ? (
          <Box p={12} textAlign="center" className="glass-panel" borderRadius="20px">
            <Text color="gray.400">No coding problems matched your filters.</Text>
          </Box>
        ) : (
          <Box className="glass-panel" borderRadius="24px" overflow="hidden">
            {/* Header Row (Desktop) */}
            <Flex
              display={{ base: "none", md: "flex" }}
              px={6}
              py={4}
              bg="rgba(8, 13, 25, 0.55)"
              borderBottom="1px solid rgba(255,255,255,0.08)"
              fontSize="xs"
              fontWeight="bold"
              textTransform="uppercase"
              color="#58CDFF"
              letterSpacing="wider"
            >
              <Box w="50px">Status</Box>
              <Box flex="1">Problem &amp; Module</Box>
              <Box w="120px" textAlign="center">
                Difficulty
              </Box>
              <Box w="170px" textAlign="center">
                Testcases
              </Box>
              <Box w="110px" textAlign="center">
                Acceptance
              </Box>
              <Box w="160px" textAlign="right">
                Action
              </Box>
            </Flex>

            {filteredProblems.map((prob, idx) => {
              const diff = DIFFICULTY_STYLES[prob.difficulty] || DIFFICULTY_STYLES.Easy;
              return (
                <Flex
                  key={prob.id}
                  direction={{ base: "column", md: "row" }}
                  align={{ base: "flex-start", md: "center" }}
                  px={{ base: 4, md: 6 }}
                  py={4}
                  gap={{ base: 3, md: 0 }}
                  borderBottom={
                    idx < filteredProblems.length - 1
                      ? "1px solid rgba(255,255,255,0.06)"
                      : "none"
                  }
                  _hover={{
                    bg: "rgba(88, 205, 255, 0.06)",
                    boxShadow: "inset 3px 0 0 #58CDFF",
                  }}
                  transition="all 0.18s ease"
                >
                  <Box w={{ base: "auto", md: "50px" }}>
                    {prob.is_solved ? (
                      <FaCheckCircle color="#22C55E" size={18} title="Solved" />
                    ) : (
                      <FaRegCircle color="#64748B" size={16} title="Not solved yet" />
                    )}
                  </Box>

                  <Box flex="1" pr={{ md: 4 }}>
                    <Link to={`/practice/${prob.slug}`}>
                      <Text
                        fontWeight="bold"
                        fontSize="md"
                        color="white"
                        _hover={{ color: "#58CDFF" }}
                      >
                        {prob.title}
                      </Text>
                    </Link>
                    <Flex wrap="wrap" align="center" gap={2} mt={1.5}>
                      {prob.level_title && (
                        <Badge
                          fontSize="0.65rem"
                          bg="whiteAlpha.150"
                          color="gray.200"
                          px={2}
                          py={0.5}
                          borderRadius="md"
                        >
                          L{prob.level_number} · {prob.level_title}
                        </Badge>
                      )}
                      {prob.topic_title && (
                        <Text fontSize="xs" color="gray.400">
                          {prob.topic_title}
                        </Text>
                      )}
                      {prob.subtopic_id && (
                        <Link
                          to={`/get_started/${prob.subtopic_id}`}
                          className="inline-flex items-center gap-1 text-xs text-[#58CDFF] hover:underline"
                        >
                          <FaBookOpen size={10} /> {prob.subtopic_name}
                        </Link>
                      )}
                    </Flex>
                  </Box>

                  <Box w={{ base: "auto", md: "120px" }} textAlign={{ md: "center" }}>
                    <Box
                      as="span"
                      px={2.5}
                      py={1}
                      borderRadius="full"
                      fontSize="xs"
                      fontWeight="bold"
                      color={diff.color}
                      bg={diff.bg}
                    >
                      {prob.difficulty}
                    </Box>
                  </Box>

                  <Flex
                    w={{ base: "auto", md: "170px" }}
                    justify={{ base: "flex-start", md: "center" }}
                    align="center"
                    gap={1.5}
                    fontSize="xs"
                    color="gray.300"
                  >
                    <span>{prob.sample_count} sample</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 text-gray-400">
                      <FaLock size={10} /> {prob.hidden_count} hidden
                    </span>
                  </Flex>

                  <Box w={{ base: "auto", md: "110px" }} textAlign={{ md: "center" }} fontSize="xs" color="gray.400">
                    {prob.acceptance_rate !== null && prob.acceptance_rate !== undefined
                      ? `${prob.acceptance_rate}%`
                      : "New"}
                  </Box>

                  <Flex w={{ base: "100%", md: "160px" }} justify={{ base: "flex-start", md: "flex-end" }} gap={2}>
                    {isAdmin && (
                      <Link to={`/practice/edit/${prob.slug}`}>
                        <Button size="sm" variant="outline" colorScheme="gray" title="Edit problem">
                          <FaEdit />
                        </Button>
                      </Link>
                    )}
                    <Link to={`/practice/${prob.slug}`}>
                      <Button
                        size="sm"
                        w={{ base: "100%", md: "auto" }}
                        leftIcon={<FaPlay size={10} />}
                        borderRadius="xl"
                        className={prob.is_solved ? "glass-btn-outline" : "glass-btn-primary"}
                        bg={
                          prob.is_solved
                            ? "rgba(255,255,255,0.08)"
                            : "linear-gradient(135deg, #58CDFF 0%, #34AAFF 100%)"
                        }
                        color={prob.is_solved ? "white" : "#04111D"}
                        fontWeight="bold"
                        _hover={{
                          filter: "brightness(1.08)",
                        }}
                      >
                        {prob.is_solved ? "Review" : "Solve"}
                      </Button>
                    </Link>
                  </Flex>
                </Flex>
              );
            })}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default PracticeArena;
