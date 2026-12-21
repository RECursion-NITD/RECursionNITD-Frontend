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
      minH="100vh"
      pt="calc(69px + 2rem)"
      pb={8}
      color="white"
      px={{ base: 4, md: 8 }}
    >
      <Box maxW="1360px" mx="auto">
        {/* Hero Banner */}
        <Box
          className="glass-panel"
          p={{ base: 6, md: 8 }}
          mb={8}
          borderRadius="20px"
        >
          <Flex
            direction={{ base: "column", lg: "row" }}
            justify="space-between"
            align={{ base: "flex-start", lg: "center" }}
            gap={6}
          >
            <Box maxW="760px">
              <Flex align="center" gap={2.5} mb={2}>
                <FaFlask color="#58CDFF" size={22} />
                <Badge
                  bg="rgba(88, 205, 255, 0.14)"
                  color="#58CDFF"
                  border="1px solid rgba(88, 205, 255, 0.35)"
                  borderRadius="full"
                  fontSize="xs"
                  px={3}
                  py={0.5}
                >
                  HANDS-ON CS CORE LABS
                </Badge>
              </Flex>
              <Heading
                fontSize={{ base: "2xl", md: "4xl" }}
                fontWeight="extrabold"
                className="gradient-heading"
              >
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
                    className="glass-btn-outline"
                    bg="rgba(88, 205, 255, 0.08)"
                    color="#58CDFF"
                    border="1px solid rgba(88, 205, 255, 0.4)"
                    _hover={{ bg: "rgba(88, 205, 255, 0.2)", color: "#ffffff" }}
                  >
                    Read CS Core Concepts &amp; Diagrams
                  </Button>
                </Link>
              </Flex>
            </Box>

            <Box
              className="glass-card"
              minW={{ base: "100%", lg: "290px" }}
              p={5}
              borderRadius="16px"
            >
              <Text fontSize="xs" textTransform="uppercase" color="gray.400" letterSpacing="wider">
                Your Hands-On Progress
              </Text>
              <Flex align="baseline" justify="space-between" mt={2} mb={2}>
                <Text fontSize="2xl" fontWeight="bold" color="#58CDFF">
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
                colorScheme="cyan"
                borderRadius="full"
                bg="rgba(255,255,255,0.08)"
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
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all ${
                    active
                      ? "glass-btn-primary"
                      : "glass-pill text-slate-200 hover:text-white hover:border-[#58CDFF]/40"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </Flex>

          <Flex gap={3} wrap="wrap" align="center">
            <Flex className="glass-pill" p={1} rounded="full" gap={1}>
              {[
                { key: "all", label: "All Environments" },
                { key: "sql", label: "SQL" },
                { key: "terminal", label: "Terminal" },
              ].map((t) => {
                const isActive = activeType === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setActiveType(t.key)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                      isActive
                        ? "bg-[#58CDFF] text-[#04111d]"
                        : "text-slate-300 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </Flex>

            <InputGroup maxW={{ base: "100%", sm: "260px" }} size="sm">
              <InputLeftElement pointerEvents="none">
                <SearchIcon color="gray.400" />
              </InputLeftElement>
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search labs..."
                className="glass-input"
                borderRadius="full"
              />
            </InputGroup>
          </Flex>
        </Flex>

        {errorMsg && (
          <Box
            p={4}
            mb={6}
            rounded="xl"
            bg="rgba(239, 68, 68, 0.14)"
            border="1px solid rgba(239, 68, 68, 0.4)"
            color="red.100"
          >
            {errorMsg}
          </Box>
        )}

        {/* Labs Grid */}
        {filteredLabs.length === 0 ? (
          <Box p={10} textAlign="center" className="glass-card" rounded="2xl">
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
                  borderRadius="18px"
                  className="glass-card glass-card-hover"
                  borderColor={
                    lab.is_completed
                      ? "rgba(88, 205, 255, 0.45)"
                      : undefined
                  }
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
                      <Text fontSize="xs" color={lab.is_completed ? "#58CDFF" : "gray.400"}>
                        {pct}%
                      </Text>
                    </Flex>
                    <Progress
                      value={pct}
                      size="xs"
                      colorScheme="cyan"
                      borderRadius="full"
                      bg="rgba(255,255,255,0.08)"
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
                          className={
                            lab.is_completed ? "glass-btn-outline" : "glass-btn-primary"
                          }
                          bg={lab.is_completed ? "rgba(88, 205, 255, 0.08)" : "#58CDFF"}
                          color={lab.is_completed ? "#58CDFF" : "#04111d"}
                          border={
                            lab.is_completed
                              ? "1px solid rgba(88, 205, 255, 0.4)"
                              : "1px solid rgba(255, 255, 255, 0.25)"
                          }
                          _hover={{
                            bg: lab.is_completed ? "rgba(88, 205, 255, 0.2)" : "#7DD9FF",
                            color: lab.is_completed ? "#ffffff" : "#04111d",
                          }}
                          rightIcon={<FaArrowRight />}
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
