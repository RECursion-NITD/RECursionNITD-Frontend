import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import CodeMirror from "@uiw/react-codemirror";
import { sql as sqlLang } from "@codemirror/lang-sql";
import { oneDark } from "@codemirror/theme-one-dark";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Badge,
  Box,
  Button,
  Collapse,
  Flex,
  Heading,
  Input,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  useToast,
} from "@chakra-ui/react";
import {
  FaArrowLeft,
  FaBookOpen,
  FaCheck,
  FaCheckCircle,
  FaCode,
  FaDatabase,
  FaLightbulb,
  FaPlay,
  FaRedo,
  FaTerminal,
} from "react-icons/fa";
import {
  checkLabTask,
  getLabDetail,
  resetLabSession,
  runLabAction,
} from "../../api/labs";
import useAuth from "../../hooks/useAuth";
import Loader from "../Loader";
import "../Coding/coding.css";

const MermaidDiagram = React.lazy(() => import("../Common/MermaidDiagram"));

const DIFFICULTY_STYLES = {
  Beginner: {
    bg: "rgba(52, 211, 153, 0.12)",
    color: "#6EE7B7",
    borderColor: "rgba(52, 211, 153, 0.3)",
  },
  Intermediate: {
    bg: "rgba(251, 146, 60, 0.12)",
    color: "#FDBA74",
    borderColor: "rgba(251, 146, 60, 0.3)",
  },
  Advanced: {
    bg: "rgba(248, 113, 113, 0.12)",
    color: "#FCA5A5",
    borderColor: "rgba(248, 113, 113, 0.3)",
  },
};

function LabMarkdown({ text }) {
  if (!text) return null;
  return (
    <Box
      className="text-sm text-gray-200 leading-relaxed"
      sx={{
        "& p": { marginBottom: "0.6rem" },
        "& ul, & ol": { paddingLeft: "1.3rem", marginBottom: "0.6rem" },
        "& li": { listStyleType: "disc", marginBottom: "0.2rem" },
        "& code": {
          backgroundColor: "#111318",
          color: "#58CDFF",
          padding: "1px 5px",
          borderRadius: "4px",
          fontSize: "0.86em",
        },
        "& pre": {
          backgroundColor: "rgba(6, 10, 22, 0.85)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          borderRadius: "8px",
          padding: "10px 12px",
          marginTop: "0.5rem",
          marginBottom: "0.6rem",
          overflowX: "auto",
        },
        "& pre code": {
          backgroundColor: "transparent",
          padding: 0,
          color: "#E2E8F0",
          fontSize: "0.82em",
        },
        "& strong": { color: "#FFFFFF" },
        "& h1, & h2, & h3": {
          color: "#FFFFFF",
          fontWeight: "bold",
          marginTop: "0.75rem",
          marginBottom: "0.4rem",
        },
      }}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ inline, className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || "");
            const lang = match ? match[1].toLowerCase() : "";
            const raw = String(children).replace(/\n$/, "");
            if (!inline && lang === "mermaid") {
              return (
                <React.Suspense
                  fallback={
                    <Box p={3} color="gray.400" fontSize="xs">
                      Loading diagram...
                    </Box>
                  }
                >
                  <MermaidDiagram chart={raw} />
                </React.Suspense>
              );
            }
            return (
              <code className={className} {...props}>
                {children}
              </code>
            );
          },
        }}
      >
        {text}
      </ReactMarkdown>
    </Box>
  );
}

export default function LabWorkspace() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { token, logoutUser } = useAuth();
  const toast = useToast();

  const redirectToLogin = useCallback(
    (expired = false) => {
      if (expired && logoutUser) {
        logoutUser();
      }
      toast({
        title: expired ? "Session expired" : "Login required",
        description:
          "Please log in to run queries/commands, check tasks, or reset a lab.",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      navigate("/login", { state: { from: location }, replace: false });
    },
    [location, logoutUser, navigate, toast]
  );

  const [lab, setLab] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [completedIds, setCompletedIds] = useState([]);
  const [activeTaskId, setActiveTaskId] = useState(null);
  const [openHints, setOpenHints] = useState({});
  const [taskFeedback, setTaskFeedback] = useState({});

  // SQL state
  const [sqlQuery, setSqlQuery] = useState("");
  const [sqlResult, setSqlResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [checkingTaskId, setCheckingTaskId] = useState(null);

  // Terminal state
  const [terminalSnapshot, setTerminalSnapshot] = useState(null);
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalHistory, setTerminalHistory] = useState([]);
  const [cmdHistory, setCmdHistory] = useState([]);
  const [cmdHistIdx, setCmdHistIdx] = useState(-1);
  const termEndRef = useRef(null);
  const termInputRef = useRef(null);
  const tabPanelsRef = useRef(null);

  const loadLab = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getLabDetail(slug);
      setLab(data);
      setCompletedIds(data.completed_task_ids || []);
      const firstTask = data.tasks?.[0] || null;
      setActiveTaskId(firstTask ? firstTask.id : null);

      if (data.lab_type === "sql") {
        setSqlQuery(firstTask?.starter_code || "SELECT 1;");
        setSqlResult(null);
      } else {
        setTerminalSnapshot(data.terminal_snapshot || null);
        setTerminalHistory([
          {
            type: "system",
            text: `Connected to RECursion CS Lab sandbox (${data.title}). Type "help" for supported commands.`,
          },
        ]);
      }
      setErrorMsg("");
    } catch (err) {
      setErrorMsg("Unable to load this interactive lab.");
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadLab();
  }, [loadLab]);

  useEffect(() => {
    termEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [terminalHistory]);

  const activeTask = useMemo(
    () => lab?.tasks?.find((t) => t.id === activeTaskId) || lab?.tasks?.[0] || null,
    [lab, activeTaskId]
  );

  const handleRunSql = async (overrideQuery) => {
    if (!token) {
      redirectToLogin();
      return;
    }
    const q = typeof overrideQuery === "string" ? overrideQuery : sqlQuery;
    if (!q.trim()) return;
    setRunning(true);
    try {
      const res = await runLabAction(slug, { query: q });
      setSqlResult(res);
    } catch (err) {
      if (err?.response?.status === 401) {
        redirectToLogin(true);
        return;
      }
      toast({
        title: "Execution failed",
        description: err?.response?.data?.detail || "Could not run SQL query.",
        status: "error",
        duration: 3000,
      });
    } finally {
      setRunning(false);
    }
  };

  const handleRunCommand = async (rawCmd) => {
    if (!token) {
      redirectToLogin();
      return;
    }
    const cmd = (typeof rawCmd === "string" ? rawCmd : terminalInput).trim();
    if (!cmd) return;
    const cwdBefore = terminalSnapshot?.cwd || "/home/coder";
    setTerminalInput("");
    setCmdHistory((prev) => [cmd, ...prev.slice(0, 49)]);
    setCmdHistIdx(-1);

    setRunning(true);
    try {
      const res = await runLabAction(slug, { command: cmd });
      if (res.cleared) {
        setTerminalHistory([]);
      } else {
        setTerminalHistory((prev) => [
          ...prev,
          { type: "cmd", cwd: cwdBefore, text: cmd },
          ...(res.output ? [{ type: "out", text: res.output }] : []),
        ]);
      }
      if (res.terminal_snapshot) {
        setTerminalSnapshot(res.terminal_snapshot);
      }
    } catch (err) {
      if (err?.response?.status === 401) {
        redirectToLogin(true);
        return;
      }
      setTerminalHistory((prev) => [
        ...prev,
        { type: "cmd", cwd: cwdBefore, text: cmd },
        { type: "err", text: "Error executing command on lab sandbox." },
      ]);
    } finally {
      setRunning(false);
      termInputRef.current?.focus();
    }
  };

  const handleCheckTask = async (task) => {
    if (!task) return;
    if (!token) {
      redirectToLogin();
      return;
    }
    setCheckingTaskId(task.id);
    try {
      /* eslint-disable camelcase */
      const payload =
        lab.lab_type === "sql"
          ? { task_id: task.id, query: sqlQuery }
          : { task_id: task.id };
      /* eslint-enable camelcase */

      const res = await checkLabTask(slug, payload);
      if (res.execution_result) {
        setSqlResult(res.execution_result);
      }
      if (Array.isArray(res.completed_task_ids)) {
        setCompletedIds(res.completed_task_ids);
      }
      setTaskFeedback((prev) => ({
        ...prev,
        [task.id]: {
          passed: Boolean(res.passed),
          message: res.message || (res.passed ? "Task passed!" : "Not quite yet."),
        },
      }));

      toast({
        title: res.passed ? `Task ${task.order} Passed!` : "Check failed",
        description: res.message,
        status: res.passed ? "success" : "warning",
        duration: 3000,
        isClosable: true,
      });

      // Advance active task highlight if completed and another pending exists
      if (res.passed && lab.tasks?.length) {
        const updatedDone = new Set(res.completed_task_ids || []);
        const nextPending = lab.tasks.find(
          (t) => t.order > task.order && !updatedDone.has(t.id)
        );
        if (nextPending) {
          setActiveTaskId(nextPending.id);
        }
      }
    } catch (err) {
      if (err?.response?.status === 401) {
        redirectToLogin(true);
        return;
      }
      toast({
        title: "Verification error",
        status: "error",
        duration: 2500,
      });
    } finally {
      setCheckingTaskId(null);
    }
  };

  const handleReset = async () => {
    if (!token) {
      redirectToLogin();
      return;
    }
    try {
      const res = await resetLabSession(slug, false);
      if (res.terminal_snapshot) {
        setTerminalSnapshot(res.terminal_snapshot);
        setTerminalHistory([
          {
            type: "system",
            text: "Environment reset to clean initial state. Existing completed checkmarks are preserved.",
          },
        ]);
      } else if (lab?.tasks?.[0]?.starter_code) {
        setSqlQuery(lab.tasks[0].starter_code);
        setSqlResult(null);
      }
      toast({
        title: "Lab sandbox reset",
        status: "info",
        duration: 2000,
      });
    } catch (err) {
      if (err?.response?.status === 401) {
        redirectToLogin(true);
        return;
      }
      toast({ title: "Reset failed", status: "error", duration: 2000 });
    }
  };

  const handleTerminalKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleRunCommand();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cmdHistory.length > 0) {
        const nextIdx = Math.min(cmdHistIdx + 1, cmdHistory.length - 1);
        setCmdHistIdx(nextIdx);
        setTerminalInput(cmdHistory[nextIdx] || "");
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (cmdHistIdx > 0) {
        const nextIdx = cmdHistIdx - 1;
        setCmdHistIdx(nextIdx);
        setTerminalInput(cmdHistory[nextIdx] || "");
      } else {
        setCmdHistIdx(-1);
        setTerminalInput("");
      }
    }
  };

  if (loading) return <Loader />;

  if (errorMsg || !lab) {
    return (
      <Box className="coding-scope" minH="100vh" pt="calc(69px + 2rem)" pb={8} px={8} color="white">
        <Box className="glass-card" maxW="520px" mx="auto" p={6} rounded="2xl">
          <Text color="red.300" mb={4}>
            {errorMsg || "Lab not found."}
          </Text>
          <Link to="/labs">
            <Button
              leftIcon={<FaArrowLeft />}
              size="sm"
              className="glass-btn-outline"
              bg="rgba(88, 205, 255, 0.08)"
              color="#58CDFF"
              border="1px solid rgba(88, 205, 255, 0.4)"
              _hover={{ bg: "rgba(88, 205, 255, 0.2)", borderColor: "#58CDFF", color: "white" }}
              _active={{ bg: "rgba(88, 205, 255, 0.28)" }}
            >
              Back to Labs
            </Button>
          </Link>
        </Box>
      </Box>
    );
  }

  const totalTasks = lab.tasks?.length || 0;
  const doneCount = completedIds.length;
  const isSql = lab.lab_type === "sql";

  return (
    <Box
      className="coding-scope"
      minH="100vh"
      h={{ base: "auto", lg: "100vh" }}
      overflow={{ base: "visible", lg: "hidden" }}
      pt="69px"
      color="white"
      display="flex"
      flexDirection="column"
    >
      {/* Top Toolbar */}
      <Flex
        className="glass-panel"
        flexShrink={0}
        px={{ base: 4, md: 5 }}
        py={2.5}
        borderRadius="none"
        borderLeft="none"
        borderRight="none"
        borderTop="none"
        bg="rgba(10, 15, 28, 0.82)"
        align="center"
        justify="space-between"
        wrap="wrap"
        columnGap={4}
        rowGap={2}
      >
        <Flex align="center" gap={2.5} flex="1" minW={0}>
          <Link to="/labs" style={{ flexShrink: 0 }}>
            <Button
              size="xs"
              variant="ghost"
              color="gray.300"
              leftIcon={<FaArrowLeft />}
              px={2}
              _hover={{ color: "#58CDFF", bg: "rgba(88, 205, 255, 0.1)" }}
              _active={{ bg: "rgba(88, 205, 255, 0.18)" }}
            >
              All Labs
            </Button>
          </Link>
          <Box
            display={{ base: "none", sm: "block" }}
            w="1px"
            h="18px"
            bg="rgba(255, 255, 255, 0.14)"
            flexShrink={0}
          />
          <Heading
            fontSize={{ base: "sm", md: "md" }}
            fontWeight="bold"
            color="white"
            noOfLines={1}
            minW={0}
            title={lab.title}
          >
            {lab.title}
          </Heading>
          <Flex
            display={{ base: "none", xl: "flex" }}
            align="center"
            gap={2}
            flexShrink={0}
          >
            <Badge
              px={2.5}
              py={0.5}
              rounded="full"
              fontSize="10px"
              fontWeight="semibold"
              letterSpacing="0.04em"
              bg={isSql ? "rgba(88, 205, 255, 0.12)" : "rgba(168, 85, 247, 0.14)"}
              color={isSql ? "#58CDFF" : "#D8B4FE"}
              border="1px solid"
              borderColor={isSql ? "rgba(88, 205, 255, 0.3)" : "rgba(168, 85, 247, 0.32)"}
            >
              {isSql ? "SQL Sandbox" : "Terminal"}
            </Badge>
            <Badge
              px={2.5}
              py={0.5}
              rounded="full"
              fontSize="10px"
              fontWeight="semibold"
              letterSpacing="0.04em"
              border="1px solid"
              {...(DIFFICULTY_STYLES[lab.difficulty] || {
                bg: "rgba(255,255,255,0.08)",
                color: "gray.200",
                borderColor: "rgba(255,255,255,0.16)",
              })}
            >
              {lab.difficulty}
            </Badge>
          </Flex>
        </Flex>

        <Flex align="center" gap={2} flexShrink={0}>
          <Flex
            align="center"
            gap={1.5}
            px={2.5}
            h="24px"
            rounded="full"
            fontSize="11px"
            fontWeight="semibold"
            whiteSpace="nowrap"
            bg={
              doneCount === totalTasks && totalTasks > 0
                ? "rgba(52, 211, 153, 0.14)"
                : "rgba(88, 205, 255, 0.1)"
            }
            color={
              doneCount === totalTasks && totalTasks > 0 ? "#6EE7B7" : "#7DD9FF"
            }
            border="1px solid"
            borderColor={
              doneCount === totalTasks && totalTasks > 0
                ? "rgba(52, 211, 153, 0.32)"
                : "rgba(88, 205, 255, 0.28)"
            }
          >
            <Box
              w="6px"
              h="6px"
              rounded="full"
              bg={doneCount === totalTasks && totalTasks > 0 ? "#34D399" : "#58CDFF"}
            />
            <span>
              {doneCount}/{totalTasks} Passed
            </span>
          </Flex>
          {lab.subtopic_id && (
            <Link to={`/get_started/${lab.subtopic_id}`} style={{ flexShrink: 0 }}>
              <Button
                size="xs"
                className="glass-btn-outline"
                bg="rgba(88, 205, 255, 0.08)"
                color="#58CDFF"
                border="1px solid rgba(88, 205, 255, 0.35)"
                _hover={{ bg: "rgba(88, 205, 255, 0.2)", borderColor: "#58CDFF", color: "white" }}
                _active={{ bg: "rgba(88, 205, 255, 0.28)" }}
                leftIcon={<FaBookOpen />}
              >
                Writeup
              </Button>
            </Link>
          )}
          <Button
            size="xs"
            variant="outline"
            flexShrink={0}
            bg="rgba(255, 255, 255, 0.04)"
            borderColor="rgba(255, 255, 255, 0.18)"
            color="gray.300"
            leftIcon={<FaRedo />}
            onClick={handleReset}
            _hover={{ bg: "rgba(251, 146, 60, 0.14)", borderColor: "orange.300", color: "orange.200" }}
            _active={{ bg: "rgba(251, 146, 60, 0.22)" }}
          >
            Reset
          </Button>
        </Flex>
      </Flex>

      {/* Main Split Workspace */}
      <Flex
        flex="1"
        w="100%"
        minW={0}
        minH={0}
        align="stretch"
        direction={{ base: "column", lg: "row" }}
      >
        {/* Left Pane: Scenario, Tasks & Schema/FS Inspector */}
        <Box
          w={{ base: "100%", lg: "44%" }}
          flex={{ base: "none", lg: "0 0 44%" }}
          minW={0}
          borderRight={{ base: "none", lg: "1px solid rgba(255,255,255,0.1)" }}
          borderBottom={{ base: "1px solid rgba(255,255,255,0.1)", lg: "none" }}
          bg="rgba(13, 19, 34, 0.58)"
          backdropFilter="blur(18px)"
          overflow="hidden"
          h={{ base: "auto", lg: "100%" }}
          minH={{ base: "480px", lg: "100%" }}
        >
          <Tabs
            variant="unstyled"
            size="sm"
            display="flex"
            flexDirection="column"
            h="100%"
            w="100%"
            minW={0}
            onChange={() => {
              if (tabPanelsRef.current) {
                tabPanelsRef.current.scrollTop = 0;
              }
            }}
          >
            <TabList
              h="46px"
              flexShrink={0}
              bg="rgba(13, 19, 34, 0.75)"
              px={4}
              gap={1}
              alignItems="stretch"
              overflowX="auto"
              className="scrollbar-hide"
              borderBottom="1px solid rgba(255,255,255,0.1)"
            >
              <Tab
                px={3}
                fontSize="sm"
                fontWeight="semibold"
                color="gray.400"
                borderBottom="2px solid transparent"
                mb="-1px"
                whiteSpace="nowrap"
                transition="all 0.18s ease"
                _hover={{ color: "white", bg: "rgba(255,255,255,0.04)" }}
                _selected={{
                  color: "#58CDFF",
                  borderBottomColor: "#58CDFF",
                  bg: "rgba(88, 205, 255, 0.08)",
                }}
              >
                Scenario &amp; Tasks ({doneCount}/{totalTasks})
              </Tab>
              <Tab
                px={3}
                fontSize="sm"
                fontWeight="semibold"
                color="gray.400"
                borderBottom="2px solid transparent"
                mb="-1px"
                whiteSpace="nowrap"
                transition="all 0.18s ease"
                _hover={{ color: "white", bg: "rgba(255,255,255,0.04)" }}
                _selected={{
                  color: "#58CDFF",
                  borderBottomColor: "#58CDFF",
                  bg: "rgba(88, 205, 255, 0.08)",
                }}
              >
                {isSql ? "Schema Explorer" : "Live System Inspector"}
              </Tab>
            </TabList>

            <TabPanels
              ref={tabPanelsRef}
              flex="1"
              minH={{ base: "520px", lg: 0 }}
              overflowY="auto"
              overflowX="hidden"
              sx={{
                scrollbarGutter: "stable",
                "& [role='tabpanel']:not([hidden])": {
                  animation: "labTabFadeIn 0.16s ease",
                },
                "@keyframes labTabFadeIn": {
                  from: { opacity: 0 },
                  to: { opacity: 1 },
                },
              }}
            >
              <TabPanel p={5}>
                {lab.subtopic_id && (
                  <Link
                    to={`/get_started/${lab.subtopic_id}`}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 mb-4 rounded-xl transition-colors"
                    style={{
                      background: "rgba(11, 22, 39, 0.9)",
                      border: "1px solid #314258",
                    }}
                  >
                    <Flex align="center" gap={2.5} minW={0}>
                      <Box
                        p={1.5}
                        rounded="lg"
                        bg="rgba(88, 205, 255, 0.12)"
                        color="#58CDFF"
                        flexShrink={0}
                      >
                        <FaBookOpen size={12} />
                      </Box>
                      <Box minW={0}>
                        <Text
                          fontSize="10px"
                          textTransform="uppercase"
                          letterSpacing="0.08em"
                          color="#a3b8d1"
                          fontWeight="semibold"
                        >
                          Connected Roadmap Lesson
                        </Text>
                        <Text
                          fontSize="xs"
                          color="#87dcff"
                          fontWeight="semibold"
                          noOfLines={1}
                        >
                          {lab.level_number != null
                            ? `L${lab.level_number}`
                            : "Core"}
                          {lab.level_title ? ` · ${lab.level_title}` : ""}
                          {lab.subtopic_name ? ` → ${lab.subtopic_name}` : ""}
                        </Text>
                      </Box>
                    </Flex>
                    <Text fontSize="xs" color="#a3b8d1" flexShrink={0}>
                      Read →
                    </Text>
                  </Link>
                )}

                {lab.scenario_markdown && (
                  <Box
                    className="glass-card"
                    p={4}
                    mb={5}
                    rounded="xl"
                  >
                    <LabMarkdown text={lab.scenario_markdown} />
                  </Box>
                )}

                <Text fontSize="xs" fontWeight="bold" textTransform="uppercase" color="gray.400" mb={3}>
                  Guided Tasks
                </Text>

                <Flex direction="column" gap={3}>
                  {(lab.tasks || []).map((task) => {
                    const isDone = completedIds.includes(task.id);
                    const isSelected = activeTask?.id === task.id;
                    const fb = taskFeedback[task.id];
                    const hintOpen = Boolean(openHints[task.id]);

                    return (
                      <Box
                        key={task.id}
                        className="glass-card"
                        p={4}
                        rounded="xl"
                        borderColor={
                          isDone
                            ? "rgba(52, 211, 153, 0.55)"
                            : isSelected
                            ? "#58CDFF"
                            : "rgba(255,255,255,0.12)"
                        }
                        boxShadow={
                          isSelected
                            ? "0 0 18px rgba(88, 205, 255, 0.16)"
                            : undefined
                        }
                        onClick={() => setActiveTaskId(task.id)}
                        cursor="pointer"
                        transition="all 0.18s ease"
                        _hover={{
                          borderColor: isDone
                            ? "rgba(52, 211, 153, 0.8)"
                            : "rgba(88, 205, 255, 0.6)",
                          bg: "rgba(20, 29, 50, 0.72)",
                        }}
                      >
                        <Flex justify="space-between" align="flex-start" gap={2} mb={2}>
                          <Flex align="center" gap={2}>
                            <Badge
                              px={2}
                              py={0.5}
                              rounded="md"
                              fontSize="10px"
                              fontWeight="bold"
                              bg={
                                isDone
                                  ? "rgba(52, 211, 153, 0.16)"
                                  : "rgba(88, 205, 255, 0.1)"
                              }
                              color={isDone ? "#6EE7B7" : "#7DD9FF"}
                              border="1px solid"
                              borderColor={
                                isDone
                                  ? "rgba(52, 211, 153, 0.35)"
                                  : "rgba(88, 205, 255, 0.25)"
                              }
                            >
                              #{task.order}
                            </Badge>
                            <Text fontWeight="bold" fontSize="sm" color="white">
                              {task.title}
                            </Text>
                          </Flex>
                          {isDone && <FaCheckCircle color="#34D399" size={16} />}
                        </Flex>

                        <LabMarkdown text={task.instruction} />

                        {fb && (
                          <Box
                            mt={2}
                            p={2.5}
                            rounded="md"
                            fontSize="xs"
                            bg={fb.passed ? "rgba(16,185,129,0.16)" : "rgba(245,158,11,0.16)"}
                            color={fb.passed ? "#6EE7B7" : "#FCD34D"}
                            border="1px solid"
                            borderColor={
                              fb.passed ? "rgba(52,211,153,0.4)" : "rgba(245,158,11,0.4)"
                            }
                          >
                            {fb.message}
                          </Box>
                        )}

                        <Collapse in={hintOpen} animateOpacity>
                          <Box
                            mt={2}
                            p={2.5}
                            rounded="md"
                            bg="rgba(10, 16, 30, 0.72)"
                            fontSize="xs"
                            color="cyan.200"
                            border="1px solid rgba(88, 205, 255, 0.25)"
                          >
                            <Text fontWeight="bold" mb={1}>
                              Hint:
                            </Text>
                            {task.hint}
                          </Box>
                        </Collapse>

                        <Flex
                          mt={3}
                          gap={2}
                          wrap="wrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Button
                            size="xs"
                            className="glass-btn-primary"
                            bg="#58CDFF"
                            color="#04111d"
                            _hover={{ bg: "#7DD9FF", color: "#04111d" }}
                            _active={{ bg: "#38BDF8" }}
                            leftIcon={<FaCheck />}
                            isLoading={checkingTaskId === task.id}
                            onClick={() => handleCheckTask(task)}
                          >
                            Check Task
                          </Button>

                          {task.starter_code && (
                            <Button
                              size="xs"
                              variant="outline"
                              bg="rgba(255, 255, 255, 0.05)"
                              borderColor="whiteAlpha.300"
                              color="gray.200"
                              _hover={{ bg: "rgba(88, 205, 255, 0.14)", borderColor: "#58CDFF", color: "white" }}
                              _active={{ bg: "rgba(88, 205, 255, 0.22)" }}
                              leftIcon={<FaCode />}
                              onClick={() => {
                                if (isSql) {
                                  setSqlQuery(task.starter_code);
                                } else {
                                  setTerminalInput(task.starter_code);
                                  termInputRef.current?.focus();
                                }
                              }}
                            >
                              Load Starter
                            </Button>
                          )}

                          {task.hint && (
                            <Button
                              size="xs"
                              variant="ghost"
                              bg="transparent"
                              color="yellow.300"
                              _hover={{ bg: "rgba(250, 204, 21, 0.14)", color: "yellow.200" }}
                              _active={{ bg: "rgba(250, 204, 21, 0.22)" }}
                              leftIcon={<FaLightbulb />}
                              onClick={() =>
                                setOpenHints((prev) => ({
                                  ...prev,
                                  [task.id]: !prev[task.id],
                                }))
                              }
                            >
                              {hintOpen ? "Hide Hint" : "Hint"}
                            </Button>
                          )}
                        </Flex>
                      </Box>
                    );
                  })}
                </Flex>
              </TabPanel>

              {/* Second Tab: Schema Explorer or Live System Inspector */}
              <TabPanel p={5}>
                {isSql ? (
                  <Box>
                    <Text
                      fontSize="xs"
                      fontWeight="bold"
                      textTransform="uppercase"
                      color="gray.400"
                      mb={3}
                    >
                      Database Tables ({lab.schema_overview?.length || 0})
                    </Text>
                    <Flex direction="column" gap={4}>
                    {(lab.schema_overview || []).map((tbl) => (
                      <Box
                        key={tbl.table}
                        className="glass-card"
                        p={4}
                        rounded="xl"
                      >
                        <Flex justify="space-between" align="center" mb={2}>
                          <Flex align="center" gap={2}>
                            <FaDatabase color="#58CDFF" size={14} />
                            <Text fontWeight="bold" fontSize="sm" color="#58CDFF">
                              {tbl.table}
                            </Text>
                            <Badge
                              px={2}
                              py={0.5}
                              rounded="full"
                              fontSize="10px"
                              textTransform="lowercase"
                              bg="rgba(255, 255, 255, 0.08)"
                              color="gray.300"
                              border="1px solid rgba(255, 255, 255, 0.12)"
                            >
                              {tbl.row_count} rows
                            </Badge>
                          </Flex>
                          <Button
                            size="xs"
                            className="glass-btn-outline"
                            bg="rgba(88, 205, 255, 0.08)"
                            color="#58CDFF"
                            border="1px solid rgba(88, 205, 255, 0.4)"
                            _hover={{ bg: "rgba(88, 205, 255, 0.2)", borderColor: "#58CDFF", color: "white" }}
                            _active={{ bg: "rgba(88, 205, 255, 0.28)" }}
                            onClick={() => {
                              const q = `SELECT * FROM ${tbl.table} LIMIT 20;`;
                              setSqlQuery(q);
                              handleRunSql(q);
                            }}
                          >
                            Preview
                          </Button>
                        </Flex>

                        <Flex wrap="wrap" gap={1.5}>
                          {tbl.columns.map((col) => (
                            <Badge
                              key={col.name}
                              bg="rgba(10, 16, 30, 0.72)"
                              color="gray.200"
                              fontSize="11px"
                              px={2}
                              py={0.5}
                              textTransform="none"
                              border="1px solid rgba(255,255,255,0.1)"
                            >
                              {col.name}: {col.type || "TEXT"}
                              {col.pk ? " (PK)" : ""}
                            </Badge>
                          ))}
                        </Flex>

                        {tbl.sample_rows?.length > 0 && (
                          <Box
                            mt={3}
                            overflowX="auto"
                            rounded="md"
                            border="1px solid rgba(255,255,255,0.08)"
                          >
                            <table className="w-full text-left text-[11px] border-collapse">
                              <thead>
                                <tr className="bg-[rgba(8,13,25,0.85)] text-[#58CDFF]">
                                  {tbl.columns.map((col) => (
                                    <th
                                      key={col.name}
                                      className="px-2.5 py-1.5 border-b border-white/10 font-semibold whitespace-nowrap"
                                    >
                                      {col.name}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {tbl.sample_rows.map((row, rIdx) => (
                                  <tr
                                    key={rIdx}
                                    className={
                                      rIdx % 2 === 0
                                        ? "bg-[rgba(10,15,28,0.5)]"
                                        : "bg-[rgba(255,255,255,0.025)]"
                                    }
                                  >
                                    {row.map((cell, cIdx) => (
                                      <td
                                        key={cIdx}
                                        className="px-2.5 py-1.5 border-b border-white/5 text-gray-300 whitespace-nowrap font-mono"
                                      >
                                        {cell === null ? (
                                          <span className="text-gray-500 italic">NULL</span>
                                        ) : (
                                          String(cell)
                                        )}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </Box>
                        )}
                      </Box>
                    ))}
                    </Flex>
                  </Box>
                ) : (
                  <Box>
                    <Text
                      fontSize="xs"
                      fontWeight="bold"
                      textTransform="uppercase"
                      color="gray.400"
                      mb={3}
                    >
                      Sandbox Environment
                    </Text>
                    <Flex direction="column" gap={4}>
                    <Box className="glass-card" p={4} rounded="xl">
                      <Text fontSize="xs" color="gray.400" mb={1}>
                        CURRENT DIRECTORY
                      </Text>
                      <Text fontFamily="mono" fontSize="sm" color="#58CDFF">
                        {terminalSnapshot?.cwd || "/home/coder"}
                      </Text>
                    </Box>

                    {terminalSnapshot?.git && (
                      <Box className="glass-card" p={4} rounded="xl">
                        <Text fontSize="xs" color="gray.400" mb={2}>
                          GIT REPOSITORY STATE
                        </Text>
                        <Text fontSize="xs" color="gray.200">
                          HEAD: <strong>{terminalSnapshot.git.head}</strong> · Commits:{" "}
                          <strong>{terminalSnapshot.git.commit_count}</strong>
                        </Text>
                        <Flex gap={1.5} mt={2} wrap="wrap">
                          {terminalSnapshot.git.branches.map((br) => (
                            <Badge
                              key={br}
                              colorScheme={br === terminalSnapshot.git.head ? "green" : "gray"}
                            >
                              {br}
                            </Badge>
                          ))}
                        </Flex>
                      </Box>
                    )}

                    <Box className="glass-card" p={4} rounded="xl">
                      <Text fontSize="xs" color="gray.400" mb={2}>
                        WORKSPACE FILES ({terminalSnapshot?.files?.length || 0})
                      </Text>
                      <Flex direction="column" gap={1} maxH="220px" overflowY="auto">
                        {(terminalSnapshot?.files || []).map((fPath) => (
                          <Text key={fPath} fontFamily="mono" fontSize="xs" color="cyan.200">
                            {fPath}
                          </Text>
                        ))}
                      </Flex>
                    </Box>

                    {terminalSnapshot?.processes?.length > 0 && (
                      <Box className="glass-card" p={4} rounded="xl">
                        <Text fontSize="xs" color="gray.400" mb={2}>
                          RUNNING PROCESSES
                        </Text>
                        {terminalSnapshot.processes.map((p) => (
                          <Flex
                            key={p.pid}
                            justify="space-between"
                            fontFamily="mono"
                            fontSize="xs"
                            py={1}
                            borderBottom="1px solid rgba(255,255,255,0.06)"
                          >
                            <span>
                              PID {p.pid} ({p.user})
                            </span>
                            <span className="text-cyan-300 truncate ml-2">{p.command || p.cmd}</span>
                          </Flex>
                        ))}
                      </Box>
                    )}

                    {terminalSnapshot?.sockets?.length > 0 && (
                      <Box className="glass-card" p={4} rounded="xl">
                        <Text fontSize="xs" color="gray.400" mb={2}>
                          LISTENING SOCKETS
                        </Text>
                        {terminalSnapshot.sockets.map((s, idx) => (
                          <Flex
                            key={`${s.addr}-${s.port}-${idx}`}
                            justify="space-between"
                            fontFamily="mono"
                            fontSize="xs"
                            py={1}
                            borderBottom="1px solid rgba(255,255,255,0.06)"
                          >
                            <span>
                              {s.proto} {s.addr}:{s.port}
                            </span>
                            <span className="text-cyan-300 truncate ml-2">
                              {s.process} (pid={s.pid})
                            </span>
                          </Flex>
                        ))}
                      </Box>
                    )}
                    </Flex>
                  </Box>
                )}
              </TabPanel>
            </TabPanels>
          </Tabs>
        </Box>

        {/* Right Pane: SQL Editor + Output Table OR Interactive Terminal */}
        <Flex
          w={{ base: "100%", lg: "56%" }}
          flex={{ base: "none", lg: "0 0 56%" }}
          minW={0}
          direction="column"
          bg="rgba(10, 15, 28, 0.72)"
          backdropFilter="blur(18px)"
          h={{ base: "560px", lg: "100%" }}
          overflow="hidden"
        >
          {isSql ? (
            <>
              <Flex
                px={4}
                h={{ base: "auto", sm: "46px" }}
                minH="46px"
                py={{ base: 2, sm: 0 }}
                flexShrink={0}
                bg="rgba(13, 19, 34, 0.75)"
                borderBottom="1px solid rgba(255,255,255,0.1)"
                justify="space-between"
                align="center"
                wrap="wrap"
                gap={2}
              >
                <Flex align="center" gap={2}>
                  <FaDatabase color="#58CDFF" />
                  <Text fontSize="sm" fontWeight="bold">
                    SQLite Query Editor
                  </Text>
                  {activeTask && (
                    <Badge
                      px={2}
                      py={0.5}
                      rounded="full"
                      fontSize="10px"
                      fontWeight="semibold"
                      bg="rgba(88, 205, 255, 0.12)"
                      color="#7DD9FF"
                      border="1px solid rgba(88, 205, 255, 0.28)"
                    >
                      Task #{activeTask.order}
                    </Badge>
                  )}
                </Flex>
                <Flex gap={2}>
                  <Button
                    size="xs"
                    className="glass-btn-outline"
                    bg="rgba(88, 205, 255, 0.08)"
                    color="#58CDFF"
                    border="1px solid rgba(88, 205, 255, 0.4)"
                    _hover={{ bg: "rgba(88, 205, 255, 0.2)", borderColor: "#58CDFF", color: "white" }}
                    _active={{ bg: "rgba(88, 205, 255, 0.28)" }}
                    leftIcon={<FaPlay />}
                    isLoading={running}
                    onClick={() => handleRunSql()}
                  >
                    Run SQL
                  </Button>
                  {activeTask && (
                    <Button
                      size="xs"
                      className="glass-btn-primary"
                      bg="#58CDFF"
                      color="#04111d"
                      _hover={{ bg: "#7DD9FF", color: "#04111d" }}
                      _active={{ bg: "#38BDF8" }}
                      leftIcon={<FaCheck />}
                      isLoading={checkingTaskId === activeTask.id}
                      onClick={() => handleCheckTask(activeTask)}
                    >
                      Check Task #{activeTask.order}
                    </Button>
                  )}
                </Flex>
              </Flex>

              <Box
                flexShrink={0}
                borderBottom="1px solid rgba(255,255,255,0.08)"
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                    e.preventDefault();
                    handleRunSql();
                  }
                }}
              >
                <CodeMirror
                  value={sqlQuery}
                  height="clamp(160px, 34vh, 260px)"
                  theme={oneDark}
                  extensions={[sqlLang()]}
                  onChange={(val) => setSqlQuery(val)}
                />
              </Box>

              {/* SQL Results Pane */}
              <Box flex="1" minH={0} p={4} overflow="auto">
                <Flex justify="space-between" align="center" mb={3}>
                  <Text fontSize="xs" fontWeight="bold" textTransform="uppercase" color="gray.400">
                    Query Output
                  </Text>
                  {sqlResult && sqlResult.ok && (
                    <Text fontSize="xs" color="gray.400">
                      {sqlResult.row_count} row(s) · {sqlResult.execution_ms} ms
                      {sqlResult.truncated ? " (truncated to 200)" : ""}
                    </Text>
                  )}
                </Flex>

                {!sqlResult ? (
                  <Text fontSize="sm" color="gray.500">
                    Click &quot;Run SQL&quot; to inspect your query output, or &quot;Check Task&quot; to
                    verify against the expected result.
                  </Text>
                ) : !sqlResult.ok ? (
                  <Box p={3} rounded="md" bg="rgba(239,68,68,0.16)" border="1px solid rgba(239,68,68,0.4)">
                    <Text fontSize="sm" color="red.200" fontFamily="mono">
                      SQL Error: {sqlResult.error}
                    </Text>
                  </Box>
                ) : sqlResult.columns?.length === 0 ? (
                  <Box p={3} rounded="md" bg="rgba(52,211,153,0.14)" border="1px solid rgba(52,211,153,0.35)">
                    <Text fontSize="sm" color="green.200">
                      Statement executed successfully ({sqlResult.row_count} row(s) affected).
                    </Text>
                  </Box>
                ) : (
                  <Box overflow="auto" maxH="100%" rounded="lg" border="1px solid rgba(255,255,255,0.1)">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead className="sticky top-0 z-10">
                        <tr className="bg-[rgba(13,19,34,0.95)] text-[#58CDFF]">
                          {sqlResult.columns.map((col, idx) => (
                            <th
                              key={`${col}-${idx}`}
                              className="px-3 py-2 border-b border-white/10 font-semibold whitespace-nowrap"
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sqlResult.rows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className={
                              rIdx % 2 === 0
                                ? "bg-[rgba(10,15,28,0.55)] hover:bg-[rgba(88,205,255,0.07)] transition-colors"
                                : "bg-[rgba(255,255,255,0.03)] hover:bg-[rgba(88,205,255,0.07)] transition-colors"
                            }
                          >
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className="px-3 py-2 border-b border-white/5 text-gray-200 whitespace-nowrap font-mono"
                              >
                                {cell === null ? (
                                  <span className="text-gray-500 italic">NULL</span>
                                ) : (
                                  String(cell)
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </Box>
                )}
              </Box>
            </>
          ) : (
            <>
              <Flex
                px={4}
                h={{ base: "auto", sm: "46px" }}
                minH="46px"
                py={{ base: 2, sm: 0 }}
                flexShrink={0}
                bg="rgba(13, 19, 34, 0.75)"
                borderBottom="1px solid rgba(255,255,255,0.1)"
                justify="space-between"
                align="center"
                wrap="wrap"
                gap={2}
              >
                <Flex align="center" gap={2}>
                  <FaTerminal color="#58CDFF" />
                  <Text fontSize="sm" fontWeight="bold" fontFamily="mono">
                    coder@recursion:{terminalSnapshot?.cwd || "/home/coder"}
                  </Text>
                </Flex>
                {activeTask && (
                  <Button
                    size="xs"
                    className="glass-btn-primary"
                    bg="#58CDFF"
                    color="#04111d"
                    _hover={{ bg: "#7DD9FF", color: "#04111d" }}
                    _active={{ bg: "#38BDF8" }}
                    leftIcon={<FaCheck />}
                    isLoading={checkingTaskId === activeTask.id}
                    onClick={() => handleCheckTask(activeTask)}
                  >
                    Check Task #{activeTask.order}
                  </Button>
                )}
              </Flex>

              {/* Terminal Scrollback */}
              <Box
                flex="1"
                p={4}
                bg="rgba(6, 9, 19, 0.78)"
                fontFamily="mono"
                fontSize="13px"
                overflowY="auto"
                onClick={() => termInputRef.current?.focus()}
              >
                {terminalHistory.map((entry, idx) => (
                  <Box key={idx} mb={1.5} whiteSpace="pre-wrap" wordBreak="break-word">
                    {entry.type === "system" && (
                      <Text color="gray.400">{entry.text}</Text>
                    )}
                    {entry.type === "cmd" && (
                      <Text color="white">
                        <span className="text-[#34D399]">coder@recursion</span>:
                        <span className="text-[#58CDFF]">{entry.cwd}</span>$ {entry.text}
                      </Text>
                    )}
                    {entry.type === "out" && (
                      <Text color="gray.200">{entry.text}</Text>
                    )}
                    {entry.type === "err" && (
                      <Text color="red.300">{entry.text}</Text>
                    )}
                  </Box>
                ))}
                <div ref={termEndRef} />
              </Box>

              {/* Command Input Bar */}
              <Flex
                px={4}
                py={3}
                bg="rgba(13, 19, 34, 0.85)"
                borderTop="1px solid rgba(255,255,255,0.1)"
                align="center"
                gap={2}
              >
                <Text fontFamily="mono" fontSize="sm" color="#58CDFF" whiteSpace="nowrap">
                  $
                </Text>
                <Input
                  ref={termInputRef}
                  value={terminalInput}
                  onChange={(e) => setTerminalInput(e.target.value)}
                  onKeyDown={handleTerminalKeyDown}
                  placeholder="Type a command (e.g. ls, git status, ps aux, dig NS recursionnitd.in)..."
                  variant="unstyled"
                  fontFamily="mono"
                  fontSize="sm"
                  color="white"
                />
                <Button
                  size="xs"
                  className="glass-btn-primary"
                  bg="#58CDFF"
                  color="#04111d"
                  _hover={{ bg: "#7DD9FF", color: "#04111d" }}
                  _active={{ bg: "#38BDF8" }}
                  isLoading={running}
                  onClick={() => handleRunCommand()}
                >
                  Run
                </Button>
              </Flex>
            </>
          )}
        </Flex>
      </Flex>
    </Box>
  );
}
