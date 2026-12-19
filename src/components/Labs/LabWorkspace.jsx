import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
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
import Loader from "../Loader";
import "../Coding/coding.css";

const MermaidDiagram = React.lazy(() => import("../Common/MermaidDiagram"));

const DIFFICULTY_COLORS = {
  Beginner: "green",
  Intermediate: "orange",
  Advanced: "red",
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
  const toast = useToast();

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
    termEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [terminalHistory]);

  const activeTask = useMemo(
    () => lab?.tasks?.find((t) => t.id === activeTaskId) || lab?.tasks?.[0] || null,
    [lab, activeTaskId]
  );

  const handleRunSql = async (overrideQuery) => {
    const q = typeof overrideQuery === "string" ? overrideQuery : sqlQuery;
    if (!q.trim()) return;
    setRunning(true);
    try {
      const res = await runLabAction(slug, { query: q });
      setSqlResult(res);
    } catch (err) {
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
      <Box className="coding-scope" minH="92vh" mt="8vh" color="white" p={8}>
        <Box className="glass-card" maxW="520px" mx="auto" p={6} rounded="2xl">
          <Text color="red.300" mb={4}>
            {errorMsg || "Lab not found."}
          </Text>
          <Link to="/labs">
            <Button leftIcon={<FaArrowLeft />} size="sm" className="glass-btn-outline">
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
      minH="92vh"
      mt="8vh"
      color="white"
      display="flex"
      flexDirection="column"
    >
      {/* Top Toolbar */}
      <Flex
        className="glass-panel"
        px={{ base: 4, md: 6 }}
        py={3}
        borderRadius="none"
        borderLeft="none"
        borderRight="none"
        borderTop="none"
        align="center"
        justify="space-between"
        wrap="wrap"
        gap={3}
      >
        <Flex align="center" gap={3} wrap="wrap">
          <Link to="/labs">
            <Button
              size="xs"
              variant="ghost"
              color="gray.300"
              leftIcon={<FaArrowLeft />}
              _hover={{ color: "#58CDFF", bg: "whiteAlpha.100" }}
            >
              All Labs
            </Button>
          </Link>
          <Heading fontSize={{ base: "md", md: "lg" }} fontWeight="bold" className="gradient-heading">
            {lab.title}
          </Heading>
          <Badge colorScheme={isSql ? "cyan" : "purple"}>
            {isSql ? "SQL Sandbox" : "Interactive Terminal"}
          </Badge>
          <Badge colorScheme={DIFFICULTY_COLORS[lab.difficulty] || "gray"}>
            {lab.difficulty}
          </Badge>
        </Flex>

        <Flex align="center" gap={3} wrap="wrap">
          <Badge
            colorScheme={doneCount === totalTasks && totalTasks > 0 ? "green" : "cyan"}
            px={2.5}
            py={1}
            borderRadius="full"
          >
            {doneCount}/{totalTasks} Tasks Passed
          </Badge>
          {lab.subtopic_id && (
            <Link to={`/get_started/${lab.subtopic_id}`}>
              <Button
                size="xs"
                className="glass-btn-outline"
                leftIcon={<FaBookOpen />}
              >
                Read Writeup
              </Button>
            </Link>
          )}
          <Button
            size="xs"
            variant="outline"
            borderColor="whiteAlpha.300"
            color="gray.300"
            leftIcon={<FaRedo />}
            onClick={handleReset}
            _hover={{ borderColor: "orange.300", color: "orange.200" }}
          >
            Reset Sandbox
          </Button>
        </Flex>
      </Flex>

      {/* Main Split Workspace */}
      <Flex
        flex="1"
        direction={{ base: "column", lg: "row" }}
        minH={{ base: "auto", lg: "calc(92vh - 58px)" }}
      >
        {/* Left Pane: Scenario, Tasks & Schema/FS Inspector */}
        <Box
          w={{ base: "100%", lg: "44%" }}
          borderRight={{ base: "none", lg: "1px solid rgba(255,255,255,0.1)" }}
          borderBottom={{ base: "1px solid rgba(255,255,255,0.1)", lg: "none" }}
          bg="rgba(13, 19, 34, 0.58)"
          backdropFilter="blur(18px)"
          overflowY="auto"
          maxH={{ base: "none", lg: "calc(92vh - 58px)" }}
        >
          <Tabs colorScheme="cyan" size="sm" variant="enclosed">
            <TabList
              bg="rgba(8, 13, 25, 0.65)"
              px={4}
              pt={2}
              borderBottom="1px solid rgba(255,255,255,0.1)"
            >
              <Tab
                _selected={{
                  color: "#58CDFF",
                  bg: "rgba(13, 19, 34, 0.85)",
                  borderColor: "rgba(88, 205, 255, 0.35)",
                }}
              >
                Scenario &amp; Tasks ({doneCount}/{totalTasks})
              </Tab>
              <Tab
                _selected={{
                  color: "#58CDFF",
                  bg: "rgba(13, 19, 34, 0.85)",
                  borderColor: "rgba(88, 205, 255, 0.35)",
                }}
              >
                {isSql ? "Schema Explorer" : "Live System Inspector"}
              </Tab>
            </TabList>

            <TabPanels>
              <TabPanel p={5}>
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
                      >
                        <Flex justify="space-between" align="flex-start" gap={2} mb={2}>
                          <Flex align="center" gap={2}>
                            <Badge colorScheme={isDone ? "green" : "gray"}>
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
                              borderColor="whiteAlpha.300"
                              color="gray.200"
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
                              color="yellow.300"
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
                            <Badge colorScheme="gray">{tbl.row_count} rows</Badge>
                          </Flex>
                          <Button
                            size="xs"
                            className="glass-btn-outline"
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
                      </Box>
                    ))}
                  </Flex>
                ) : (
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
                            <span className="text-cyan-300 truncate ml-2">{p.cmd}</span>
                          </Flex>
                        ))}
                      </Box>
                    )}
                  </Flex>
                )}
              </TabPanel>
            </TabPanels>
          </Tabs>
        </Box>

        {/* Right Pane: SQL Editor + Output Table OR Interactive Terminal */}
        <Flex
          w={{ base: "100%", lg: "56%" }}
          direction="column"
          bg="rgba(10, 15, 28, 0.72)"
          backdropFilter="blur(18px)"
          minH={{ base: "540px", lg: "calc(92vh - 58px)" }}
        >
          {isSql ? (
            <>
              <Flex
                px={4}
                py={2.5}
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
                    <Badge colorScheme="cyan" variant="subtle">
                      Active: Task #{activeTask.order}
                    </Badge>
                  )}
                </Flex>
                <Flex gap={2}>
                  <Button
                    size="xs"
                    className="glass-btn-outline"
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
                      leftIcon={<FaCheck />}
                      isLoading={checkingTaskId === activeTask.id}
                      onClick={() => handleCheckTask(activeTask)}
                    >
                      Check Task #{activeTask.order}
                    </Button>
                  )}
                </Flex>
              </Flex>

              <Box borderBottom="1px solid rgba(255,255,255,0.08)">
                <CodeMirror
                  value={sqlQuery}
                  height="260px"
                  theme={oneDark}
                  extensions={[sqlLang()]}
                  onChange={(val) => setSqlQuery(val)}
                />
              </Box>

              {/* SQL Results Pane */}
              <Box flex="1" p={4} overflow="auto">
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
                  <Box overflowX="auto" rounded="lg" border="1px solid rgba(255,255,255,0.1)">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-[rgba(13,19,34,0.85)] text-[#58CDFF]">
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
                                ? "bg-[rgba(10,15,28,0.55)]"
                                : "bg-[rgba(255,255,255,0.03)]"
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
                py={2.5}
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
