import React, { useEffect, useMemo, useState } from "react";
import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  Select,
  Spinner,
  Text,
  Textarea,
  useToast,
} from "@chakra-ui/react";
import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import CodeMirror from "@uiw/react-codemirror";
import "./coding.css";
import { oneDark } from "@codemirror/theme-one-dark";
import { cpp } from "@codemirror/lang-cpp";
import { python } from "@codemirror/lang-python";
import { java } from "@codemirror/lang-java";
import { javascript } from "@codemirror/lang-javascript";
import {
  FaArrowLeft,
  FaBookOpen,
  FaCheckCircle,
  FaClock,
  FaHistory,
  FaLightbulb,
  FaLock,
  FaPlay,
  FaPaperPlane,
  FaRedo,
  FaTimesCircle,
} from "react-icons/fa";
import {
  getProblemDetail,
  getProblemSubmissions,
  runProblemCode,
  submitProblemCode,
} from "../../api/coding";
import useAuth from "../../hooks/useAuth";

const LANGUAGE_EXTENSIONS = {
  cpp: () => [cpp()],
  python: () => [python()],
  java: () => [java()],
  javascript: () => [javascript()],
};

const DIFFICULTY_STYLES = {
  Easy: { color: "#22C55E", bg: "rgba(34, 197, 94, 0.14)" },
  Medium: { color: "#F59E0B", bg: "rgba(245, 158, 11, 0.14)" },
  Hard: { color: "#EF4444", bg: "rgba(239, 68, 68, 0.14)" },
};

const STATUS_COLORS = {
  Accepted: "#22C55E",
  Executed: "#58CDFF",
  "Wrong Answer": "#EF4444",
  "Time Limit Exceeded": "#F59E0B",
  "Runtime Error": "#F97316",
  "Compilation Error": "#EF4444",
};

const draftStorageKey = (slug, lang) => `rec_code_draft_${slug}_${lang}`;

const CodeWorkspace = () => {
  const { slug } = useParams();
  const { user } = useAuth();
  const toast = useToast();

  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [leftTab, setLeftTab] = useState("description");
  const [bottomTab, setBottomTab] = useState("testcase");
  const [selectedCaseIdx, setSelectedCaseIdx] = useState(0); // -1 means custom input
  const [customInput, setCustomInput] = useState("");

  const [language, setLanguage] = useState("cpp");
  const [code, setCode] = useState("");

  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [execResult, setExecResult] = useState(null);
  const [selectedResultIdx, setSelectedResultIdx] = useState(0);

  const [submissions, setSubmissions] = useState([]);
  const [loadingSubs, setLoadingSubs] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setExecResult(null);
    setSelectedCaseIdx(0);
    setLeftTab("description");
    setBottomTab("testcase");

    getProblemDetail(slug)
      .then((data) => {
        if (!active) return;
        setProblem(data);
        const langs = data.supported_languages || [];
        const defaultLang =
          langs.find((l) => l.id === "cpp")?.id || langs[0]?.id || "cpp";
        setLanguage(defaultLang);

        const saved = localStorage.getItem(draftStorageKey(slug, defaultLang));
        setCode(saved !== null ? saved : "");
        setCustomInput(data.sample_testcases?.[0]?.input_data || "");
        setErrorMsg("");
      })
      .catch((err) => {
        console.error("Failed to load problem:", err);
        if (active) setErrorMsg("Problem not found or failed to load.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const fetchSubmissions = async () => {
    setLoadingSubs(true);
    try {
      const res = await getProblemSubmissions(slug);
      setSubmissions(res.results || []);
    } catch (err) {
      console.error("Failed to fetch submissions:", err);
    } finally {
      setLoadingSubs(false);
    }
  };

  useEffect(() => {
    if (leftTab === "submissions") {
      fetchSubmissions();
    }
  }, [leftTab, slug, user]);

  const handleLanguageChange = (newLang) => {
    if (problem) {
      localStorage.setItem(draftStorageKey(slug, language), code);
      const saved = localStorage.getItem(draftStorageKey(slug, newLang));
      setCode(saved !== null ? saved : "");
    }
    setLanguage(newLang);
  };

  const handleCodeChange = (value) => {
    setCode(value);
    localStorage.setItem(draftStorageKey(slug, language), value);
  };

  const handleResetCode = () => {
    if (!problem) return;
    setCode("");
    localStorage.removeItem(draftStorageKey(slug, language));
    toast({
      title: "Code editor cleared",
      status: "info",
      duration: 1500,
      isClosable: true,
    });
  };

  const handleRun = async () => {
    if (!code.trim()) {
      toast({
        title: "Code cannot be empty",
        status: "warning",
        duration: 2000,
      });
      return;
    }
    setRunning(true);
    setBottomTab("result");
    try {
      const payload = { language, code };
      if (selectedCaseIdx === -1) {
        payload.customInput = customInput;
      }
      const res = await runProblemCode(slug, payload);
      setExecResult(res);
      setSelectedResultIdx(0);
    } catch (err) {
      const msg = err?.response?.data?.detail || "Execution failed.";
      toast({
        title: "Run Error",
        description: msg,
        status: "error",
        duration: 3000,
      });
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!code.trim()) {
      toast({
        title: "Code cannot be empty",
        status: "warning",
        duration: 2000,
      });
      return;
    }
    setSubmitting(true);
    setBottomTab("result");
    try {
      const res = await submitProblemCode(slug, { language, code });
      setExecResult(res);
      setSelectedResultIdx(0);
      if (res.status === "Accepted") {
        // eslint-disable-next-line camelcase
        setProblem((prev) => (prev ? { ...prev, is_solved: true } : prev));
        toast({
          title: "Accepted!",
          description: `Passed ${res.passed_testcases}/${res.total_testcases} testcases in ${res.runtime_ms} ms.`,
          status: "success",
          duration: 3500,
          isClosable: true,
        });
      } else {
        toast({
          title: res.status,
          description: `Passed ${res.passed_testcases}/${res.total_testcases} testcases.`,
          status: "error",
          duration: 3000,
          isClosable: true,
        });
      }
      if (leftTab === "submissions") {
        fetchSubmissions();
      }
    } catch (err) {
      const msg = err?.response?.data?.detail || "Submission failed.";
      toast({
        title: "Submit Error",
        description: msg,
        status: "error",
        duration: 3000,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const extensions = useMemo(() => {
    const fn = LANGUAGE_EXTENSIONS[language];
    return fn ? fn() : [];
  }, [language]);

  if (loading) {
    return (
      <Flex minH="92vh" mt="8vh" justify="center" align="center">
        <Spinner size="xl" color="#58CDFF" />
      </Flex>
    );
  }

  if (errorMsg || !problem) {
    return (
      <Box minH="92vh" mt="8vh" color="white" p={8}>
        <Box maxW="600px" mx="auto" p={6} className="glass-panel" borderRadius="20px">
          <Text fontWeight="bold" color="red.300" mb={4}>
            {errorMsg || "Problem not found."}
          </Text>
          <Link to="/practice">
            <Button className="glass-btn-primary" size="sm" borderRadius="xl">
              Back to Coding Arena
            </Button>
          </Link>
        </Box>
      </Box>
    );
  }

  const diffStyle =
    DIFFICULTY_STYLES[problem.difficulty] || DIFFICULTY_STYLES.Easy;
  const samples = problem.sample_testcases || [];
  const activeSample = selectedCaseIdx >= 0 ? samples[selectedCaseIdx] : null;
  const activeResult = execResult?.results?.[selectedResultIdx] || null;

  return (
    <Box
      className="coding-scope"
      w="100%"
      m={0}
      minH="100vh"
      h={{ base: "auto", lg: "100vh" }}
      overflow={{ base: "visible", lg: "hidden" }}
      pt="69px"
      color="white"
      display="flex"
      flexDirection="column"
    >
      {/* Top Action Bar */}
      <Flex
        w="100%"
        m={0}
        flexShrink={0}
        px={{ base: 3, md: 5 }}
        py={2.5}
        bg="rgba(10, 15, 28, 0.82)"
        backdropFilter="blur(18px)"
        borderBottom="1px solid rgba(255,255,255,0.1)"
        align="center"
        justify="space-between"
        wrap="wrap"
        columnGap={3}
        rowGap={2}
      >
        <Flex align="center" gap={3} wrap="wrap">
          <Link to="/practice">
            <Button
              size="sm"
              variant="ghost"
              color="gray.300"
              leftIcon={<FaArrowLeft />}
              _hover={{ color: "#58CDFF", bg: "whiteAlpha.100" }}
            >
              Problems
            </Button>
          </Link>
          <Heading fontSize={{ base: "md", md: "lg" }} fontWeight="bold">
            {problem.title}
          </Heading>
          <Box
            as="span"
            px={2.5}
            py={0.5}
            borderRadius="full"
            fontSize="xs"
            fontWeight="bold"
            color={diffStyle.color}
            bg={diffStyle.bg}
          >
            {problem.difficulty}
          </Box>
          {problem.is_solved && (
            <Badge
              colorScheme="green"
              display="inline-flex"
              alignItems="center"
              gap={1}
            >
              <FaCheckCircle /> Solved
            </Badge>
          )}
          {problem.subtopic_id && (
            <Link
              to={`/get_started/${problem.subtopic_id}`}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded bg-[#58CDFF]/10 text-[#58CDFF] hover:bg-[#58CDFF]/20 transition"
            >
              <FaBookOpen size={11} />
              Learn: {problem.subtopic_name}
            </Link>
          )}
        </Flex>

        <Flex align="center" gap={2.5}>
          <Button
            size="sm"
            leftIcon={<FaPlay size={11} />}
            isLoading={running}
            isDisabled={submitting}
            loadingText="Running..."
            onClick={handleRun}
            bg="#262A33"
            color="white"
            border="1px solid rgba(255,255,255,0.15)"
            _hover={{ bg: "#323844" }}
          >
            Run
          </Button>
          <Button
            size="sm"
            leftIcon={<FaPaperPlane size={11} />}
            isLoading={submitting}
            isDisabled={running}
            loadingText="Judging..."
            onClick={handleSubmit}
            bg="#22C55E"
            color="black"
            fontWeight="bold"
            _hover={{ bg: "#16A34A", color: "white" }}
          >
            Submit
          </Button>
        </Flex>
      </Flex>

      {/* Main Split View */}
      <Flex
        w="100%"
        m={0}
        minW={0}
        minH={0}
        direction={{ base: "column", lg: "row" }}
        align="stretch"
        flex="1"
      >
        {/* LEFT PANE: Problem Statement & Submissions */}
        <Box
          w={{ base: "100%", lg: "46%" }}
          flex={{ base: "none", lg: "0 0 46%" }}
          minW={0}
          m={0}
          h={{ base: "auto", lg: "100%" }}
          display="flex"
          flexDirection="column"
          overflow="hidden"
          borderRight={{ lg: "1px solid rgba(255,255,255,0.1)" }}
          bg="rgba(10, 15, 28, 0.62)"
          backdropFilter="blur(18px)"
        >
          {/* Left Tabs */}
          <Flex
            h="48px"
            flexShrink={0}
            px={4}
            align="stretch"
            borderBottom="1px solid rgba(255,255,255,0.08)"
            bg="rgba(10, 15, 28, 0.75)"
            gap={4}
          >
            <Button
              variant="unstyled"
              h="100%"
              display="inline-flex"
              alignItems="center"
              px={1}
              fontSize="sm"
              fontWeight="bold"
              borderRadius={0}
              mb="-1px"
              borderBottom={
                leftTab === "description"
                  ? "2px solid #58CDFF"
                  : "2px solid transparent"
              }
              color={leftTab === "description" ? "#58CDFF" : "gray.400"}
              _hover={{ color: leftTab === "description" ? "#58CDFF" : "white" }}
              onClick={() => setLeftTab("description")}
            >
              Description
            </Button>
            <Button
              variant="unstyled"
              h="100%"
              px={1}
              fontSize="sm"
              fontWeight="bold"
              borderRadius={0}
              mb="-1px"
              borderBottom={
                leftTab === "submissions"
                  ? "2px solid #58CDFF"
                  : "2px solid transparent"
              }
              color={leftTab === "submissions" ? "#58CDFF" : "gray.400"}
              _hover={{ color: leftTab === "submissions" ? "#58CDFF" : "white" }}
              onClick={() => setLeftTab("submissions")}
              display="inline-flex"
              alignItems="center"
              gap={1.5}
            >
              <FaHistory size={12} /> Submissions
            </Button>
          </Flex>

          <Box flex="1" minH={0} overflowY="auto" overflowX="hidden">
          {leftTab === "description" ? (
            <Box p={5} className="space-y-5">
              {/* Module Tags */}
              {(problem.level_title || problem.topic_title) && (
                <Flex wrap="wrap" gap={2}>
                  {problem.level_title && (
                    <Badge bg="whiteAlpha.150" color="gray.200">
                      Level {problem.level_number}: {problem.level_title}
                    </Badge>
                  )}
                  {problem.topic_title && (
                    <Badge bg="rgba(88,205,255,0.12)" color="#58CDFF">
                      {problem.topic_title}
                    </Badge>
                  )}
                </Flex>
              )}

              {/* Problem Description */}
              <Box
                color="gray.200"
                fontSize="sm"
                lineHeight="1.75"
                sx={{
                  "& p": { mb: 3 },
                  "& ul, & ol": { pl: 5, mb: 3 },
                  "& li": { listStyleType: "disc", mb: 1 },
                  "& code": {
                    bg: "#23272F",
                    color: "#58CDFF",
                    px: 1.5,
                    py: 0.5,
                    borderRadius: "4px",
                  },
                }}
              >
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {problem.description}
                </ReactMarkdown>
              </Box>

              {problem.input_format && (
                <Box>
                  <Text fontWeight="bold" fontSize="sm" color="white" mb={1.5}>
                    Input Format
                  </Text>
                  <Box
                    fontSize="sm"
                    color="gray.300"
                    sx={{
                      "& ul": { pl: 5 },
                      "& li": { listStyleType: "disc", mb: 1 },
                      "& code": {
                        bg: "#23272F",
                        color: "#58CDFF",
                        px: 1.5,
                        borderRadius: "4px",
                      },
                    }}
                  >
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {problem.input_format}
                    </ReactMarkdown>
                  </Box>
                </Box>
              )}

              {problem.output_format && (
                <Box>
                  <Text fontWeight="bold" fontSize="sm" color="white" mb={1.5}>
                    Output Format
                  </Text>
                  <Box
                    fontSize="sm"
                    color="gray.300"
                    sx={{
                      "& code": {
                        bg: "#23272F",
                        color: "#58CDFF",
                        px: 1.5,
                        borderRadius: "4px",
                      },
                    }}
                  >
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {problem.output_format}
                    </ReactMarkdown>
                  </Box>
                </Box>
              )}

              {/* Example Testcases */}
              <Box>
                <Text fontWeight="bold" fontSize="sm" color="white" mb={2.5}>
                  Examples
                </Text>
                <Flex direction="column" gap={3}>
                  {samples.map((tc, i) => (
                    <Box
                      key={tc.id ?? i}
                      p={3.5}
                      borderRadius="8px"
                      bg="#1D2026"
                      border="1px solid rgba(255,255,255,0.08)"
                    >
                      <Text
                        fontSize="xs"
                        fontWeight="bold"
                        color="#58CDFF"
                        mb={2}
                      >
                        Example {i + 1}
                      </Text>
                      <Box mb={2}>
                        <Text fontSize="xs" color="gray.400" mb={1}>
                          Input:
                        </Text>
                        <pre className="text-xs bg-[#111317] p-2.5 rounded border border-white/10 overflow-x-auto text-gray-100">
                          {tc.input_data}
                        </pre>
                      </Box>
                      <Box mb={tc.explanation ? 2 : 0}>
                        <Text fontSize="xs" color="gray.400" mb={1}>
                          Output:
                        </Text>
                        <pre className="text-xs bg-[#111317] p-2.5 rounded border border-white/10 overflow-x-auto text-gray-100">
                          {tc.expected_output}
                        </pre>
                      </Box>
                      {tc.explanation && (
                        <Text
                          fontSize="xs"
                          color="gray.300"
                          mt={2}
                          whiteSpace="pre-wrap"
                        >
                          <b>Explanation:</b> {tc.explanation}
                        </Text>
                      )}
                    </Box>
                  ))}
                </Flex>
              </Box>

              {/* Constraints */}
              {problem.constraints && (
                <Box>
                  <Text fontWeight="bold" fontSize="sm" color="white" mb={1.5}>
                    Constraints
                  </Text>
                  <Box
                    p={3}
                    borderRadius="8px"
                    bg="#1D2026"
                    fontSize="xs"
                    color="gray.300"
                    sx={{
                      "& ul": { pl: 4 },
                      "& li": { listStyleType: "disc", mb: 1 },
                      "& code": {
                        bg: "#111317",
                        color: "#58CDFF",
                        px: 1.5,
                        borderRadius: "4px",
                      },
                    }}
                  >
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {problem.constraints}
                    </ReactMarkdown>
                  </Box>
                </Box>
              )}

              {/* Hints */}
              {problem.hints && (
                <Accordion allowToggle>
                  <AccordionItem
                    border="1px solid rgba(255,255,255,0.08)"
                    borderRadius="8px"
                    bg="#1D2026"
                  >
                    <AccordionButton _hover={{ bg: "whiteAlpha.50" }}>
                      <Flex
                        flex="1"
                        textAlign="left"
                        align="center"
                        gap={2}
                        fontSize="sm"
                        fontWeight="bold"
                        color="yellow.300"
                      >
                        <FaLightbulb /> Hint
                      </Flex>
                      <AccordionIcon />
                    </AccordionButton>
                    <AccordionPanel pb={4} fontSize="sm" color="gray.300">
                      {problem.hints}
                    </AccordionPanel>
                  </AccordionItem>
                </Accordion>
              )}

              {/* Limits Footer */}
              <Flex
                pt={3}
                borderTop="1px solid rgba(255,255,255,0.08)"
                justify="space-between"
                fontSize="xs"
                color="gray.400"
                wrap="wrap"
                gap={2}
              >
                <span className="inline-flex items-center gap-1">
                  <FaClock /> Time Limit: {problem.time_limit_ms} ms
                </span>
                <span className="inline-flex items-center gap-1">
                  <FaLock /> {problem.sample_count} Example +{" "}
                  {problem.hidden_testcase_count} Hidden Testcases
                </span>
              </Flex>
            </Box>
          ) : (
            /* SUBMISSIONS TAB */
            <Box p={5}>
              {!user ? (
                <Box p={5} bg="#1D2026" borderRadius="8px" textAlign="center">
                  <Text fontSize="sm" color="gray.300" mb={3}>
                    Log in to view your submission history and track your solved
                    problems.
                  </Text>
                  <Link to="/login">
                    <Button
                      size="sm"
                      bg="#58CDFF"
                      color="black"
                      fontWeight="bold"
                    >
                      Go to Login
                    </Button>
                  </Link>
                </Box>
              ) : loadingSubs ? (
                <Flex justify="center" py={10}>
                  <Spinner color="#58CDFF" />
                </Flex>
              ) : submissions.length === 0 ? (
                <Text fontSize="sm" color="gray.400">
                  No submissions yet. Click Submit to grade your solution
                  against all testcases!
                </Text>
              ) : (
                <Flex direction="column" gap={3}>
                  {submissions.map((sub) => (
                    <Box
                      key={sub.id}
                      p={3.5}
                      borderRadius="8px"
                      bg="#1D2026"
                      border="1px solid rgba(255,255,255,0.08)"
                    >
                      <Flex
                        justify="space-between"
                        align="center"
                        wrap="wrap"
                        gap={2}
                      >
                        <Text
                          fontWeight="bold"
                          fontSize="sm"
                          color={STATUS_COLORS[sub.status] || "white"}
                        >
                          {sub.status}
                        </Text>
                        <Text fontSize="xs" color="gray.400">
                          {new Date(sub.created_at).toLocaleString()}
                        </Text>
                      </Flex>
                      <Flex
                        justify="space-between"
                        align="center"
                        mt={2}
                        fontSize="xs"
                        color="gray.300"
                      >
                        <span>
                          {sub.passed_testcases}/{sub.total_testcases} testcases
                          · <b>{sub.language.toUpperCase()}</b> ·{" "}
                          {sub.runtime_ms !== null
                            ? `${sub.runtime_ms} ms`
                            : "-"}
                        </span>
                        <Button
                          size="xs"
                          variant="outline"
                          borderColor="#58CDFF"
                          color="#58CDFF"
                          onClick={() => {
                            setLanguage(sub.language);
                            handleCodeChange(sub.code);
                            toast({
                              title: "Loaded submission into editor",
                              status: "info",
                              duration: 1500,
                            });
                          }}
                        >
                          Load Code
                        </Button>
                      </Flex>
                    </Box>
                  ))}
                </Flex>
              )}
            </Box>
          )}
          </Box>
        </Box>

        {/* RIGHT PANE: Editor + Testcase/Result Console */}
        <Flex
          direction="column"
          align="stretch"
          w={{ base: "100%", lg: "54%" }}
          flex={{ base: "none", lg: "0 0 54%" }}
          minW={0}
          m={0}
          h={{ base: "640px", lg: "100%" }}
          overflow="hidden"
          bg="rgba(8, 12, 24, 0.72)"
          backdropFilter="blur(18px)"
        >
          {/* Editor Toolbar */}
          <Flex
            w="100%"
            h="48px"
            flexShrink={0}
            m={0}
            px={4}
            py={0}
            bg="rgba(10, 15, 28, 0.75)"
            borderBottom="1px solid rgba(255,255,255,0.08)"
            justify="space-between"
            align="center"
            gap={3}
          >
            <Select
              size="sm"
              w="210px"
              bg="rgba(6, 9, 19, 0.7)"
              borderColor="whiteAlpha.200"
              borderRadius="lg"
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value)}
            >
              {(
                problem.supported_languages || [
                  { id: "cpp", label: "C++ (G++ 17)" },
                  { id: "python", label: "Python 3" },
                  { id: "java", label: "Java" },
                  { id: "javascript", label: "JavaScript (Node.js)" },
                ]
              ).map((lang) => (
                <option
                  key={lang.id}
                  value={lang.id}
                  style={{ background: "#1D2026" }}
                >
                  {lang.label}
                </option>
              ))}
            </Select>

            <Button
              size="xs"
              variant="ghost"
              color="gray.400"
              leftIcon={<FaRedo />}
              onClick={handleResetCode}
              _hover={{ color: "white", bg: "whiteAlpha.100" }}
            >
              Clear Code
            </Button>
          </Flex>

          {/* CodeMirror Editor */}
          <Box
            w="100%"
            m={0}
            flex="1"
            minH="180px"
            overflow="hidden"
            bg="#282c34"
            borderBottom="1px solid rgba(255,255,255,0.08)"
          >
            <CodeMirror
              value={code}
              height="100%"
              minHeight="180px"
              style={{ height: "100%" }}
              placeholder="Write your solution here..."
              theme={oneDark}
              extensions={extensions}
              onChange={handleCodeChange}
              basicSetup={{
                lineNumbers: true,
                highlightActiveLineGutter: true,
                highlightActiveLine: true,
                foldGutter: true,
                autocompletion: true,
                bracketMatching: true,
                closeBrackets: true,
                indentOnInput: true,
                tabSize: 4,
              }}
            />
          </Box>

          {/* Bottom Console: Testcases & Results */}
          <Box
            w="100%"
            m={0}
            h={{ base: "320px", lg: "285px" }}
            overflowY="auto"
            bg="rgba(10, 15, 28, 0.68)"
            backdropFilter="blur(16px)"
          >
            <Flex
              px={4}
              bg="rgba(8, 13, 25, 0.55)"
              borderBottom="1px solid rgba(255,255,255,0.08)"
              gap={4}
              align="center"
            >
              <Button
                variant="unstyled"
                py={2.5}
                fontSize="xs"
                fontWeight="bold"
                borderRadius={0}
                borderBottom={
                  bottomTab === "testcase"
                    ? "2px solid #58CDFF"
                    : "2px solid transparent"
                }
                color={bottomTab === "testcase" ? "#58CDFF" : "gray.400"}
                onClick={() => setBottomTab("testcase")}
              >
                Testcase
              </Button>
              <Button
                variant="unstyled"
                py={2.5}
                fontSize="xs"
                fontWeight="bold"
                borderRadius={0}
                borderBottom={
                  bottomTab === "result"
                    ? "2px solid #58CDFF"
                    : "2px solid transparent"
                }
                color={bottomTab === "result" ? "#58CDFF" : "gray.400"}
                onClick={() => setBottomTab("result")}
              >
                Test Result
              </Button>
            </Flex>

            {bottomTab === "testcase" ? (
              <Box p={4}>
                <Flex wrap="wrap" gap={2} mb={3}>
                  {samples.map((tc, i) => (
                    <Button
                      key={tc.id ?? i}
                      size="xs"
                      bg={selectedCaseIdx === i ? "#58CDFF" : "#23272F"}
                      color={selectedCaseIdx === i ? "black" : "gray.200"}
                      onClick={() => setSelectedCaseIdx(i)}
                    >
                      Case {i + 1}
                    </Button>
                  ))}
                  <Button
                    size="xs"
                    bg={selectedCaseIdx === -1 ? "#58CDFF" : "#23272F"}
                    color={selectedCaseIdx === -1 ? "black" : "gray.200"}
                    onClick={() => setSelectedCaseIdx(-1)}
                  >
                    Custom Input
                  </Button>
                </Flex>

                {selectedCaseIdx === -1 ? (
                  <Box>
                    <Text fontSize="xs" color="gray.400" mb={1}>
                      Custom Stdin Input (evaluated when clicking Run):
                    </Text>
                    <Textarea
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                      rows={4}
                      fontFamily="mono"
                      fontSize="xs"
                      bg="#111317"
                      borderColor="whiteAlpha.200"
                    />
                  </Box>
                ) : activeSample ? (
                  <Flex direction={{ base: "column", sm: "row" }} align="stretch" gap={3}>
                    <Box flex="1" display="flex" flexDirection="column">
                      <Text fontSize="xs" color="gray.400" mb={1}>
                        Input
                      </Text>
                      <pre className="flex-1 text-xs bg-[#111317] p-2.5 rounded border border-white/10 overflow-x-auto">
                        {activeSample.input_data}
                      </pre>
                    </Box>
                    <Box flex="1" display="flex" flexDirection="column">
                      <Text fontSize="xs" color="gray.400" mb={1}>
                        Expected Output
                      </Text>
                      <pre className="flex-1 text-xs bg-[#111317] p-2.5 rounded border border-white/10 overflow-x-auto">
                        {activeSample.expected_output}
                      </pre>
                    </Box>
                  </Flex>
                ) : null}
              </Box>
            ) : (
              <Box p={4}>
                {running || submitting ? (
                  <Flex align="center" gap={3} py={6} justify="center">
                    <Spinner size="sm" color="#58CDFF" />
                    <Text fontSize="sm" color="gray.300">
                      {submitting
                        ? "Compiling & running all example + hidden testcases..."
                        : "Running against example testcases..."}
                    </Text>
                  </Flex>
                ) : !execResult ? (
                  <Text fontSize="xs" color="gray.400">
                    Click <b>Run</b> to test against example testcases, or{" "}
                    <b>Submit</b> to judge against all hidden testcases.
                  </Text>
                ) : (
                  <Box className="space-y-3">
                    {/* Verdict Summary */}
                    <Flex
                      align="center"
                      justify="space-between"
                      wrap="wrap"
                      gap={2}
                    >
                      <Flex align="center" gap={2.5}>
                        <Text
                          fontSize="md"
                          fontWeight="bold"
                          color={STATUS_COLORS[execResult.status] || "white"}
                        >
                          {execResult.status}
                        </Text>
                        {execResult.mode !== "custom" && (
                          <Badge
                            colorScheme={
                              execResult.status === "Accepted" ? "green" : "red"
                            }
                          >
                            {execResult.passed_testcases} /{" "}
                            {execResult.total_testcases} passed
                          </Badge>
                        )}
                        {execResult.runtime_ms !== undefined && (
                          <Text fontSize="xs" color="gray.400">
                            Runtime: {execResult.runtime_ms} ms
                          </Text>
                        )}
                      </Flex>
                      {execResult.mode === "submit" && (
                        <Text fontSize="xs" color="gray.400">
                          {execResult.saved
                            ? "Saved to your submissions"
                            : "Log in to save submission history"}
                        </Text>
                      )}
                    </Flex>

                    {/* Compile Error */}
                    {execResult.compile_error && (
                      <pre className="text-xs bg-red-950/60 text-red-200 p-3 rounded border border-red-500/40 overflow-x-auto whitespace-pre-wrap">
                        {execResult.compile_error}
                      </pre>
                    )}

                    {/* Per-Testcase Pills */}
                    {execResult.results?.length > 0 && (
                      <>
                        <Flex wrap="wrap" gap={2}>
                          {execResult.results.map((r, idx) => (
                            <Button
                              key={idx}
                              size="xs"
                              variant="unstyled"
                              display="inline-flex"
                              alignItems="center"
                              gap={1.5}
                              px={3}
                              py={1.5}
                              h="auto"
                              borderRadius="md"
                              bg={
                                selectedResultIdx === idx
                                  ? "#263244"
                                  : "#1D2026"
                              }
                              border={
                                selectedResultIdx === idx
                                  ? "1px solid #58CDFF"
                                  : "1px solid rgba(255,255,255,0.12)"
                              }
                              color="white"
                              _hover={{ bg: "#2B3548" }}
                              _active={{ bg: "#263244" }}
                              onClick={() => setSelectedResultIdx(idx)}
                            >
                              {r.passed ? (
                                <FaCheckCircle color="#22C55E" />
                              ) : (
                                <FaTimesCircle color="#EF4444" />
                              )}
                              <span>
                                {r.is_custom
                                  ? "Custom"
                                  : r.is_sample
                                  ? `Case ${r.testcase_number}`
                                  : `Hidden #${r.testcase_number}`}
                              </span>
                              {!r.is_sample && (
                                <FaLock size={9} color="#9CA3AF" />
                              )}
                            </Button>
                          ))}
                        </Flex>

                        {activeResult && (
                          <Box
                            p={3}
                            borderRadius="8px"
                            bg="#111317"
                            border="1px solid rgba(255,255,255,0.08)"
                          >
                            {activeResult.is_sample ? (
                              <Box className="space-y-2">
                                <Flex
                                  justify="space-between"
                                  fontSize="xs"
                                  color="gray.400"
                                >
                                  <span>
                                    Status:{" "}
                                    <b
                                      style={{
                                        color:
                                          STATUS_COLORS[activeResult.status] ||
                                          "white",
                                      }}
                                    >
                                      {activeResult.status}
                                    </b>
                                  </span>
                                  <span>{activeResult.runtime_ms} ms</span>
                                </Flex>
                                <Box>
                                  <Text fontSize="xs" color="gray.400">
                                    Input:
                                  </Text>
                                  <pre className="text-xs bg-[#181B20] p-2 rounded overflow-x-auto">
                                    {activeResult.input}
                                  </pre>
                                </Box>
                                <Flex
                                  direction={{ base: "column", sm: "row" }}
                                  gap={2}
                                >
                                  <Box flex="1">
                                    <Text fontSize="xs" color="gray.400">
                                      Your Output:
                                    </Text>
                                    <pre className="text-xs bg-[#181B20] p-2 rounded overflow-x-auto">
                                      {activeResult.actual_output || "(empty)"}
                                    </pre>
                                  </Box>
                                  {activeResult.expected_output !== null &&
                                    activeResult.expected_output !==
                                      undefined && (
                                      <Box flex="1">
                                        <Text fontSize="xs" color="gray.400">
                                          Expected Output:
                                        </Text>
                                        <pre className="text-xs bg-[#181B20] p-2 rounded overflow-x-auto">
                                          {activeResult.expected_output}
                                        </pre>
                                      </Box>
                                    )}
                                </Flex>
                                {activeResult.stderr && (
                                  <Box>
                                    <Text fontSize="xs" color="orange.300">
                                      Stderr:
                                    </Text>
                                    <pre className="text-xs bg-orange-950/40 text-orange-200 p-2 rounded overflow-x-auto">
                                      {activeResult.stderr}
                                    </pre>
                                  </Box>
                                )}
                              </Box>
                            ) : (
                              <Flex
                                align="center"
                                justify="space-between"
                                fontSize="xs"
                              >
                                <Flex align="center" gap={2}>
                                  <FaLock color="#9CA3AF" />
                                  <span>
                                    Hidden Testcase #
                                    {activeResult.testcase_number}:{" "}
                                    <b
                                      style={{
                                        color:
                                          STATUS_COLORS[activeResult.status] ||
                                          "white",
                                      }}
                                    >
                                      {activeResult.status}
                                    </b>
                                  </span>
                                </Flex>
                                <Text color="gray.400">
                                  {activeResult.runtime_ms} ms
                                </Text>
                              </Flex>
                            )}
                          </Box>
                        )}
                      </>
                    )}
                  </Box>
                )}
              </Box>
            )}
          </Box>
        </Flex>
      </Flex>
    </Box>
  );
};

export default CodeWorkspace;
