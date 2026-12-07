import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  Input,
  InputGroup,
  InputLeftElement,
  Progress,
  SimpleGrid,
  Text,
} from "@chakra-ui/react";
import { SearchIcon } from "@chakra-ui/icons";
import {
  FaArrowRight,
  FaBookOpen,
  FaCheckCircle,
  FaClock,
  FaDatabase,
  FaFlask,
  FaTerminal,
} from "react-icons/fa";
import { listLabs } from "../../api/labs";
import Loader from "../Loader";
import "../Coding/coding.css";

const CATEGORIES = [
  "All",
  "DBMS & SQL",
  "Operating Systems",
  "Computer Networks",
  "Git & Dev Tools",
];

const DIFFICULTY_COLORS = {
  Beginner: "green",
  Intermediate: "orange",
  Advanced: "red",
};

export default function LabsHub() {
  const [labs, setLabs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeType, setActiveType] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    listLabs()
      .then((data) => {
        if (!mounted) return;
        setLabs(Array.isArray(data?.results) ? data.results : []);
        setErrorMsg("");
      })
      .catch(() => {
        if (!mounted) return;
        setErrorMsg("Unable to load interactive CS labs right now.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredLabs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return labs.filter((lab) => {
      if (activeCategory !== "All" && lab.category !== activeCategory) {
        return false;
      }
      if (activeType !== "all" && lab.lab_type !== activeType) {
        return false;
      }
      if (q) {
        const hay = `${lab.title} ${lab.summary} ${lab.category} ${
          lab.topic_title || ""
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [labs, activeCategory, activeType, searchQuery]);

  const stats = useMemo(() => {
    const totalLabs = labs.length;
    const completedLabs = labs.filter((l) => l.is_completed).length;
    const totalTasks = labs.reduce((acc, l) => acc + (l.tasks_count || 0), 0);
    const doneTasks = labs.reduce(
      (acc, l) => acc + (l.completed_tasks_count || 0),
      0
    );
    return { totalLabs, completedLabs, totalTasks, doneTasks };
  }, [labs]);

  if (loading) {
    return <Loader />;
  }

  return (
    <Box
      className="coding-scope"
      minH="92vh"
      mt="8vh"
      bg="#16181D"
      color="white"
      px={{ base: 4, md: 8 }}
      py={8}
    >
      <Box maxW="1360px" mx="auto">
        {/* Hero Banner */}
        <Box
          p={{ base: 6, md: 8 }}
          mb={8}
          borderRadius="16px"
          bg="linear-gradient(135deg, rgba(16,85,62,0.35) 0%, rgba(25,72,106,0.4) 55%, rgba(22,24,29,0.95) 100%)"
          border="1px solid rgba(52, 211, 153, 0.3)"
        >
          <Flex
            direction={{ base: "column", lg: "row" }}
            justify="space-between"
            align={{ base: "flex-start", lg: "center" }}
            gap={6}
          >
            <Box maxW="760px">
              <Flex align="center" gap={2.5} mb={2}>
                <FaFlask color="#34D399" size={22} />
                <Badge colorScheme="green" variant="subtle" fontSize="xs" px={2.5} py={0.5}>
                  HANDS-ON CS CORE LABS
                </Badge>
              </Flex>
              <Heading fontSize={{ base: "2xl", md: "4xl" }} fontWeight="extrabold">
                Interactive Engineering Playgrounds
              </Heading>
              <Text color="gray.300" mt={3} lineHeight="1.7">
                Practice real SWE core skills directly in your browser — write SQL queries
                with live schema inspection &amp; EXPLAIN plans, debug Linux processes &amp;
                DNS/HTTP logs, and master Git branching workflows with instant automated
                checks.
              </Text>
              <Flex gap={3} mt={5} wrap="wrap">
                <Link to="/get_started">
                  <Button
                    size="sm"
                    leftIcon={<FaBookOpen />}
                    bg="#1D222B"
                    color="#58CDFF"
                    border="1px solid rgba(88, 205, 255, 0.35)"
                    _hover={{ bg: "#252C38" }}
                  >
                    Read CS Core Concepts &amp; Diagrams
                  </Button>
                </Link>
              </Flex>
            </Box>

            <Box
              minW={{ base: "100%", lg: "290px" }}
              p={5}
              borderRadius="12px"
              bg="#16181D"
              border="1px solid rgba(255,255,255,0.1)"
            >
              <Text fontSize="xs" textTransform="uppercase" color="gray.400" letterSpacing="wider">
                Your Hands-On Progress
              </Text>
              <Flex align="baseline" justify="space-between" mt={2} mb={2}>
                <Text fontSize="2xl" fontWeight="bold" color="#34D399">
                  {stats.doneTasks} / {stats.totalTasks}
                </Text>
                <Text fontSize="xs" color="gray.400">
                  tasks passed ({stats.completedLabs}/{stats.totalLabs} labs)
                </Text>
              </Flex>
              <Progress
                value={
                  stats.totalTasks > 0
                    ? Math.round((stats.doneTasks / stats.totalTasks) * 100)
                    : 0
                }
                size="sm"
                colorScheme="teal"
                borderRadius="full"
                bg="#23272F"
              />
            </Box>
          </Flex>
        </Box>

        {/* Filters & Search */}
        <Flex
          direction={{ base: "column", md: "row" }}
          justify="space-between"
          align={{ base: "stretch", md: "center" }}
          gap={4}
          mb={6}
        >
          <Flex gap={2} wrap="wrap">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <Button
                  key={cat}
                  size="sm"
                  onClick={() => setActiveCategory(cat)}
                  bg={active ? "#34D399" : "#23272F"}
                  color={active ? "#0B1117" : "gray.200"}
                  fontWeight={active ? "bold" : "medium"}
                  border="1px solid"
                  borderColor={active ? "#34D399" : "rgba(255,255,255,0.08)"}
                  _hover={{ bg: active ? "#10B981" : "#2D333E" }}
                >
                  {cat}
                </Button>
              );
            })}
          </Flex>

          <Flex gap={3} wrap="wrap" align="center">
            <Flex bg="#23272F" p={1} rounded="lg" border="1px solid rgba(255,255,255,0.08)">
              {[
                { key: "all", label: "All Environments" },
                { key: "sql", label: "SQL" },
                { key: "terminal", label: "Terminal" },
              ].map((t) => (
                <Button
                  key={t.key}
                  size="xs"
                  onClick={() => setActiveType(t.key)}
                  bg={activeType === t.key ? "#58CDFF" : "transparent"}
                  color={activeType === t.key ? "black" : "gray.300"}
                  _hover={{ bg: activeType === t.key ? "#58CDFF" : "whiteAlpha.100" }}
                >
                  {t.label}
                </Button>
              ))}
            </Flex>

            <InputGroup maxW={{ base: "100%", sm: "260px" }} size="sm">
              <InputLeftElement pointerEvents="none">
                <SearchIcon color="gray.400" />
              </InputLeftElement>
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search labs..."
                bg="#23272F"
                borderColor="rgba(255,255,255,0.12)"
                borderRadius="md"
              />
            </InputGroup>
          </Flex>
        </Flex>

        {errorMsg && (
          <Box p={4} mb={6} rounded="md" bg="red.900" color="red.100">
            {errorMsg}
          </Box>
        )}

        {/* Labs Grid */}
        {filteredLabs.length === 0 ? (
          <Box p={10} textAlign="center" bg="#23272F" rounded="xl">
            <Text color="gray.400">No interactive labs match your current filter.</Text>
          </Box>
        ) : (
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
            {filteredLabs.map((lab) => {
              const total = lab.tasks_count || 0;
              const done = lab.completed_tasks_count || 0;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              const isSql = lab.lab_type === "sql";

              return (
                <Flex
                  key={lab.id}
                  direction="column"
                  justify="space-between"
                  p={6}
                  borderRadius="14px"
                  bg="#23272F"
                  border="1px solid"
                  borderColor={
                    lab.is_completed
                      ? "rgba(52, 211, 153, 0.5)"
                      : "rgba(255,255,255,0.09)"
                  }
                  _hover={{
                    borderColor: isSql ? "#58CDFF" : "#34D399",
                    transform: "translateY(-2px)",
                  }}
                  transition="all 0.18s ease"
                >
                  <Box>
                    <Flex justify="space-between" align="center" gap={2} mb={3} wrap="wrap">
                      <Flex align="center" gap={2}>
                        <Badge
                          colorScheme={isSql ? "cyan" : "purple"}
                          display="inline-flex"
                          alignItems="center"
                          gap={1}
                        >
                          {isSql ? <FaDatabase /> : <FaTerminal />}
                          {isSql ? "SQL Sandbox" : "Terminal"}
                        </Badge>
                        <Badge colorScheme={DIFFICULTY_COLORS[lab.difficulty] || "gray"}>
                          {lab.difficulty}
                        </Badge>
                      </Flex>
                      <Flex align="center" gap={1.5} fontSize="xs" color="gray.400">
                        <FaClock />
                        <span>~{lab.estimated_minutes} min</span>
                      </Flex>
                    </Flex>

                    <Text fontSize="xs" color="#58CDFF" fontWeight="semibold" mb={1}>
                      {lab.category}
                    </Text>

                    <Flex align="flex-start" justify="space-between" gap={2}>
                      <Heading fontSize="lg" color="white" lineHeight="1.35">
                        {lab.title}
                      </Heading>
                      {lab.is_completed && (
                        <FaCheckCircle
                          color="#34D399"
                          size={20}
                          style={{ flexShrink: 0, marginTop: "3px" }}
                          title="Completed"
                        />
                      )}
                    </Flex>

                    <Text fontSize="sm" color="gray.300" mt={2.5} lineHeight="1.6">
                      {lab.summary}
                    </Text>
                  </Box>

                  <Box mt={5}>
                    <Flex justify="space-between" align="center" mb={1.5}>
                      <Text fontSize="xs" color="gray.400">
                        Tasks completed: {done}/{total}
                      </Text>
                      <Text fontSize="xs" color={lab.is_completed ? "#34D399" : "gray.400"}>
                        {pct}%
                      </Text>
                    </Flex>
                    <Progress
                      value={pct}
                      size="xs"
                      colorScheme={lab.is_completed ? "green" : "cyan"}
                      borderRadius="full"
                      bg="#16181D"
                      mb={4}
                    />

                    <Flex justify="space-between" align="center" gap={2}>
                      {lab.subtopic_id ? (
                        <Link
                          to={`/get_started/${lab.subtopic_id}`}
                          className="text-xs text-[#58CDFF] hover:underline truncate"
                        >
                          Read Guide →
                        </Link>
                      ) : (
                        <Box />
                      )}

                      <Link to={`/labs/${lab.slug}`}>
                        <Button
                          size="sm"
                          bg={lab.is_completed ? "#1D222B" : "#34D399"}
                          color={lab.is_completed ? "#34D399" : "#0B1117"}
                          border={
                            lab.is_completed ? "1px solid rgba(52, 211, 153, 0.5)" : "none"
                          }
                          fontWeight="bold"
                          rightIcon={<FaArrowRight />}
                          _hover={{
                            bg: "#10B981",
                            color: "white",
                          }}
                        >
                          {lab.is_completed
                            ? "Review Lab"
                            : done > 0
                            ? "Continue Lab"
                            : "Launch Lab"}
                        </Button>
                      </Link>
                    </Flex>
                  </Box>
                </Flex>
              );
            })}
          </SimpleGrid>
        )}
      </Box>
    </Box>
  );
}
