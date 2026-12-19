import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Badge,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  Input,
  Select,
  SimpleGrid,
  Spinner,
  Switch,
  Text,
  Textarea,
  useToast,
} from "@chakra-ui/react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  FaArrowLeft,
  FaCheck,
  FaCode,
  FaEye,
  FaFileUpload,
  FaLock,
  FaMagic,
  FaPlus,
  FaSave,
  FaTrash,
} from "react-icons/fa";
import {
  adminCreateProblem,
  adminDeleteProblem,
  adminGenerateTestcases,
  adminGetProblem,
  adminListProblems,
  adminUpdateProblem,
} from "../../api/coding";
import { getApiError } from "../../utils/getApiError";
import "./coding.css";

const DEFAULT_GENERATOR_TEMPLATE = `import random

def generate(case_index):
    # Print one complete test case to stdout for each case_index (1..N)
    n = random.randint(2, min(20, 4 + case_index * 2))
    arr = [random.randint(1, 100) for _ in range(n)]
    print(n)
    print(*arr)
`;

const stopEnterPropagation = (e) => {
  if (e.key === "Enter") {
    e.stopPropagation();
  }
};

const parseBatchInputs = (rawText) =>
  (rawText || "")
    .split(/^\s*(?:---|===)\s*$/m)
    .map((block) => block.replace(/^\n+|\n+$/g, ""))
    .filter((block) => block.trim() !== "");

const slugifyTitle = (text) =>
  (text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

const emptySample = () => ({
  inputData: "",
  expectedOutput: "",
  explanation: "",
});
const emptyHidden = () => ({ inputData: "", expectedOutput: "" });

const AdminProblemUpload = () => {
  const { slug: editSlug } = useParams();
  const isEditMode = Boolean(editSlug);
  const navigate = useNavigate();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [categories, setCategories] = useState([]);
  const [existingProblems, setExistingProblems] = useState([]);
  const [activeView, setActiveView] = useState("editor"); // editor | preview | manage
  const [slugTouched, setSlugTouched] = useState(false);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [difficulty, setDifficulty] = useState("Easy");
  const [order, setOrder] = useState(0);
  const [isPublished, setIsPublished] = useState(true);
  const [timeLimitMs, setTimeLimitMs] = useState(2000);
  const [memoryLimitMb, setMemoryLimitMb] = useState(256);

  const [levelId, setLevelId] = useState("");
  const [topicId, setTopicId] = useState("");
  const [subtopicId, setSubtopicId] = useState("");
  const [newTopicTitle, setNewTopicTitle] = useState("");
  const [newSubtopicTitle, setNewSubtopicTitle] = useState("");
  const [creatingTopic, setCreatingTopic] = useState(false);
  const [creatingSubtopic, setCreatingSubtopic] = useState(false);

  const [description, setDescription] = useState("");
  const [inputFormat, setInputFormat] = useState("");
  const [outputFormat, setOutputFormat] = useState("");
  const [constraints, setConstraints] = useState("");
  const [hints, setHints] = useState("");

  const [sampleCases, setSampleCases] = useState([emptySample()]);
  const [hiddenCases, setHiddenCases] = useState([emptyHidden()]);

  const [generatorMode, setGeneratorMode] = useState("script"); // script | batch
  const [generatorCode, setGeneratorCode] = useState(
    DEFAULT_GENERATOR_TEMPLATE
  );
  const [generateCount, setGenerateCount] = useState(5);
  const [batchInputsText, setBatchInputsText] = useState("");
  const [solutionLanguage, setSolutionLanguage] = useState("python");
  const [solutionCode, setSolutionCode] = useState("");
  const [replaceHiddenOnGenerate, setReplaceHiddenOnGenerate] = useState(false);
  const [generatingCases, setGeneratingCases] = useState(false);
  const [generatorErrorMsg, setGeneratorErrorMsg] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);

    const reqs = [adminListProblems()];
    if (isEditMode) {
      reqs.push(adminGetProblem(editSlug));
    }

    Promise.all(reqs)
      .then(([listData, detailData]) => {
        if (!active) return;
        const cats = listData.categories || [];
        setCategories(cats);
        setExistingProblems(listData.results || []);

        if (detailData) {
          setTitle(detailData.title || "");
          setSlug(detailData.slug || "");
          setSlugTouched(true);
          setDifficulty(detailData.difficulty || "Easy");
          setOrder(detailData.order ?? 0);
          setIsPublished(detailData.is_published !== false);
          setTimeLimitMs(detailData.time_limit_ms || 2000);
          setMemoryLimitMb(detailData.memory_limit_mb || 256);
          setLevelId(
            detailData.level_number !== null &&
              detailData.level_number !== undefined
              ? String(detailData.level_number)
              : ""
          );
          setTopicId(detailData.topic_id ? String(detailData.topic_id) : "");
          setSubtopicId(
            detailData.subtopic_id ? String(detailData.subtopic_id) : ""
          );
          setDescription(detailData.description || "");
          setInputFormat(detailData.input_format || "");
          setOutputFormat(detailData.output_format || "");
          setConstraints(detailData.constraints || "");
          setHints(detailData.hints || "");
          setSampleCases(
            detailData.sample_testcases?.length
              ? detailData.sample_testcases.map((tc) => ({
                  inputData: tc.input_data || "",
                  expectedOutput: tc.expected_output || "",
                  explanation: tc.explanation || "",
                }))
              : [emptySample()]
          );
          setHiddenCases(
            detailData.hidden_testcases?.length
              ? detailData.hidden_testcases.map((tc) => ({
                  inputData: tc.input_data || "",
                  expectedOutput: tc.expected_output || "",
                }))
              : []
          );
        } else if (cats.length > 0 && !levelId) {
          setLevelId(String(cats[0].Number));
        }
      })
      .catch((err) => {
        toast({
          title: "Admin access required",
          description: getApiError(err),
          status: "error",
          duration: 4000,
          isClosable: true,
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [editSlug, isEditMode]);

  const selectedLevel = useMemo(
    () => categories.find((l) => String(l.Number) === String(levelId)) || null,
    [categories, levelId]
  );

  const availableTopics = useMemo(
    () => (selectedLevel ? selectedLevel.topic || [] : []),
    [selectedLevel]
  );

  const selectedTopic = useMemo(
    () => availableTopics.find((t) => String(t.id) === String(topicId)) || null,
    [availableTopics, topicId]
  );

  const availableSubtopics = useMemo(
    () => (selectedTopic ? selectedTopic.subtopic || [] : []),
    [selectedTopic]
  );

  const handleTitleChange = (val) => {
    setTitle(val);
    if (!slugTouched && !isEditMode) {
      setSlug(slugifyTitle(val));
    }
  };

  const handleLevelChange = (val) => {
    setLevelId(val);
    setTopicId("");
    setSubtopicId("");
    setNewTopicTitle("");
    setNewSubtopicTitle("");
    setCreatingTopic(false);
    setCreatingSubtopic(false);
  };

  const handleTopicChange = (val) => {
    setTopicId(val);
    setSubtopicId("");
    setNewSubtopicTitle("");
    setCreatingSubtopic(false);
  };

  const updateCase = (setter, idx, field, value) => {
    setter((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const handleBulkTestcaseFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const pairs = new Map();
    const inExts = new Set(["in", "inp"]);
    const outExts = new Set(["out", "ans"]);

    for (const file of files) {
      const parts = file.name.split(".");
      if (parts.length < 2) continue;
      const ext = parts.pop().toLowerCase();
      const base = parts.join(".").toLowerCase();
      const text = await file.text();

      if (inExts.has(ext) || base.startsWith("input")) {
        const key = base.replace(/^input[_-]?/, "") || base;
        const entry = pairs.get(key) || { inputData: "", expectedOutput: "" };
        entry.inputData = text;
        pairs.set(key, entry);
      } else if (outExts.has(ext) || base.startsWith("output")) {
        const key = base.replace(/^output[_-]?/, "") || base;
        const entry = pairs.get(key) || { inputData: "", expectedOutput: "" };
        entry.expectedOutput = text;
        pairs.set(key, entry);
      }
    }

    const imported = Array.from(pairs.entries())
      .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
      .map(([, pair]) => pair)
      .filter((pair) => pair.inputData !== "" || pair.expectedOutput !== "");

    if (!imported.length) {
      toast({
        title: "No valid testcase pairs found",
        description:
          "Select matching .in / .out (or .ans) files such as 1.in and 1.out.",
        status: "warning",
        duration: 4000,
        isClosable: true,
      });
    } else {
      setHiddenCases((prev) => {
        const nonEmpty = prev.filter(
          (tc) => tc.inputData.trim() || tc.expectedOutput.trim()
        );
        return [...nonEmpty, ...imported];
      });
      toast({
        title: `Imported ${imported.length} hidden testcase(s)`,
        status: "success",
        duration: 3000,
        isClosable: true,
      });
    }
    e.target.value = "";
  };

  const batchInputsList = useMemo(
    () => parseBatchInputs(batchInputsText),
    [batchInputsText]
  );

  const handleGenerateHiddenTestcases = async () => {
    setGeneratorErrorMsg("");
    if (!solutionCode.trim()) {
      toast({
        title: "Reference solution required",
        description:
          "Paste your working solution code in the selected language to generate expected outputs.",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (generatorMode === "script" && !generatorCode.trim()) {
      toast({
        title: "Generator script required",
        description:
          "Provide a Python generator script or switch to Batch Inputs mode.",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (generatorMode === "batch" && batchInputsList.length === 0) {
      toast({
        title: "Batch inputs required",
        description:
          "Enter at least one test input (separate multiple cases with --- on its own line).",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    /* eslint-disable camelcase */
    const payload = {
      solution_language: solutionLanguage,
      solution_code: solutionCode,
      time_limit_ms: Number(timeLimitMs) || 2000,
      ...(generatorMode === "script"
        ? {
            generator_code: generatorCode,
            count: Math.max(1, Math.min(30, Number(generateCount) || 5)),
          }
        : {
            inputs: batchInputsList.slice(0, 30),
          }),
    };
    /* eslint-enable camelcase */

    setGeneratingCases(true);
    try {
      const res = await adminGenerateTestcases(payload);
      if (res.generator_error) {
        setGeneratorErrorMsg(`Generator Error:\n${res.generator_error}`);
        return;
      }
      if (res.compile_error) {
        setGeneratorErrorMsg(
          `Solution Compilation Error:\n${res.compile_error}`
        );
        return;
      }

      const results = res.results || [];
      const failed = results.filter((r) => r.status !== "OK");
      const validGenerated = results
        .filter((r) => r.status === "OK")
        .map((r) => ({
          inputData: r.input_data || "",
          expectedOutput: r.expected_output || "",
        }));

      if (failed.length > 0) {
        const firstFail = failed[0];
        setGeneratorErrorMsg(
          `Solution failed on generated case #${firstFail.testcase_number} (${
            firstFail.status
          }): ${firstFail.stderr || "No stderr"}`
        );
      }

      if (validGenerated.length > 0) {
        setHiddenCases((prev) => {
          if (replaceHiddenOnGenerate) {
            return validGenerated;
          }
          const nonEmpty = prev.filter(
            (tc) => tc.inputData.trim() || tc.expectedOutput.trim()
          );
          return [...nonEmpty, ...validGenerated];
        });
        toast({
          title: `Generated ${validGenerated.length} hidden testcase(s)`,
          description:
            failed.length > 0
              ? `${failed.length} case(s) failed during solution execution and were skipped.`
              : `Max solution runtime: ${res.runtime_ms ?? 0} ms`,
          status: failed.length > 0 ? "warning" : "success",
          duration: 3500,
          isClosable: true,
        });
      }
    } catch (err) {
      const msg = getApiError(err);
      setGeneratorErrorMsg(msg);
      toast({
        title: "Testcase generation failed",
        description: msg,
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setGeneratingCases(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast({
        title: "Missing required fields",
        description: "Problem title and statement description are required.",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    /* eslint-disable camelcase */
    const cleanedSamples = sampleCases
      .filter(
        (tc) => tc.inputData.trim() !== "" || tc.expectedOutput.trim() !== ""
      )
      .map((tc) => ({
        input_data: tc.inputData,
        expected_output: tc.expectedOutput,
        explanation: tc.explanation,
      }));
    if (!cleanedSamples.length) {
      toast({
        title: "Example testcase required",
        description:
          "Add at least one example testcase (like Codeforces samples).",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    const cleanedHidden = hiddenCases
      .filter(
        (tc) => tc.inputData.trim() !== "" || tc.expectedOutput.trim() !== ""
      )
      .map((tc) => ({
        input_data: tc.inputData,
        expected_output: tc.expectedOutput,
      }));

    const payload = {
      title: title.trim(),
      slug: slug.trim(),
      difficulty,
      order: Number(order) || 0,
      is_published: isPublished,
      time_limit_ms: Number(timeLimitMs) || 2000,
      memory_limit_mb: Number(memoryLimitMb) || 256,
      level_id: levelId !== "" ? Number(levelId) : null,
      topic_id: !creatingTopic && topicId !== "" ? Number(topicId) : null,
      subtopic_id:
        !creatingSubtopic && subtopicId !== "" ? Number(subtopicId) : null,
      new_topic_title: creatingTopic ? newTopicTitle.trim() : "",
      new_subtopic_title: creatingSubtopic ? newSubtopicTitle.trim() : "",
      description,
      input_format: inputFormat,
      output_format: outputFormat,
      constraints,
      hints,
      sample_testcases: cleanedSamples,
      hidden_testcases: cleanedHidden,
    };
    /* eslint-enable camelcase */

    setSaving(true);
    try {
      const saved = isEditMode
        ? await adminUpdateProblem(editSlug, payload)
        : await adminCreateProblem(payload);

      toast({
        title: isEditMode ? "Problem updated!" : "Problem uploaded!",
        description: `${saved.title} is now ${
          saved.is_published ? "live under its category" : "saved as draft"
        }.`,
        status: "success",
        duration: 3500,
        isClosable: true,
      });
      navigate(saved.is_published ? `/practice/${saved.slug}` : "/practice");
    } catch (err) {
      toast({
        title: "Failed to save problem",
        description: getApiError(err),
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!isEditMode || !window.confirm(`Delete "${title}" permanently?`))
      return;
    setDeleting(true);
    try {
      await adminDeleteProblem(editSlug);
      toast({
        title: "Problem deleted",
        status: "info",
        duration: 3000,
        isClosable: true,
      });
      navigate("/practice");
    } catch (err) {
      toast({
        title: "Delete failed",
        description: getApiError(err),
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setDeleting(false);
    }
  };

  const categoryLabel = [
    selectedLevel
      ? `Level ${selectedLevel.Number}: ${selectedLevel.Level_title}`
      : null,
    creatingTopic ? newTopicTitle.trim() : selectedTopic?.Topic_title,
    creatingSubtopic
      ? newSubtopicTitle.trim()
      : availableSubtopics.find((s) => String(s.id) === String(subtopicId))
          ?.sub_topic,
  ]
    .filter(Boolean)
    .join(" / ");

  if (loading) {
    return (
      <Flex minH="92vh" mt="8vh" bg="#14161A" align="center" justify="center">
        <Spinner size="xl" color="#58CDFF" />
      </Flex>
    );
  }

  return (
    <Box
      className="coding-scope"
      w="100%"
      m={0}
      minH="92vh"
      mt="8vh"
      bg="#14161A"
      color="white"
      px={{ base: 4, md: 8 }}
      py={8}
    >
      <Box maxW="1220px" mx="auto">
        {/* Top Bar */}
        <Flex
          justify="space-between"
          align={{ base: "flex-start", md: "center" }}
          direction={{ base: "column", md: "row" }}
          gap={4}
          mb={6}
        >
          <Box>
            <Link
              to="/practice"
              className="inline-flex items-center gap-2 text-sm text-[#58CDFF] hover:underline mb-2"
            >
              <FaArrowLeft size={12} /> Back to Coding Arena
            </Link>
            <Flex align="center" gap={3}>
              <Heading fontSize={{ base: "xl", md: "2xl" }}>
                {isEditMode
                  ? `Edit Problem: ${title}`
                  : "Admin Problem Setter Studio"}
              </Heading>
              <Badge
                colorScheme="cyan"
                variant="subtle"
                px={2.5}
                py={0.5}
                borderRadius="full"
              >
                Admin Only
              </Badge>
            </Flex>
            <Text color="gray.400" fontSize="sm" mt={1}>
              Author Codeforces-style statements, assign a curriculum category,
              and attach example + hidden judge testcases.
            </Text>
          </Box>

          <Flex gap={2} wrap="wrap">
            <Button
              size="sm"
              leftIcon={<FaCode />}
              bg={activeView === "editor" ? "#58CDFF" : "#1D2026"}
              color={activeView === "editor" ? "black" : "gray.200"}
              onClick={() => setActiveView("editor")}
            >
              Editor
            </Button>
            <Button
              size="sm"
              leftIcon={<FaEye />}
              bg={activeView === "preview" ? "#58CDFF" : "#1D2026"}
              color={activeView === "preview" ? "black" : "gray.200"}
              onClick={() => setActiveView("preview")}
            >
              CF Preview
            </Button>
            <Button
              size="sm"
              bg={activeView === "manage" ? "#58CDFF" : "#1D2026"}
              color={activeView === "manage" ? "black" : "gray.200"}
              onClick={() => setActiveView("manage")}
            >
              Manage Problems ({existingProblems.length})
            </Button>
          </Flex>
        </Flex>

        {activeView === "manage" ? (
          <Box
            bg="#1D2026"
            borderRadius="12px"
            border="1px solid rgba(255,255,255,0.08)"
            overflow="hidden"
          >
            {existingProblems.map((prob, idx) => (
              <Flex
                key={prob.id}
                justify="space-between"
                align="center"
                px={6}
                py={4}
                borderBottom={
                  idx < existingProblems.length - 1
                    ? "1px solid rgba(255,255,255,0.06)"
                    : "none"
                }
                _hover={{ bg: "rgba(255,255,255,0.03)" }}
                gap={4}
                wrap="wrap"
              >
                <Box>
                  <Flex align="center" gap={2}>
                    <Text fontWeight="bold">{prob.title}</Text>
                    <Badge
                      colorScheme={
                        prob.is_published === false ? "yellow" : "green"
                      }
                    >
                      {prob.is_published === false ? "Draft" : "Published"}
                    </Badge>
                    <Badge colorScheme="purple">{prob.difficulty}</Badge>
                  </Flex>
                  <Text fontSize="xs" color="gray.400" mt={1}>
                    {prob.level_title || "No Level"} ·{" "}
                    {prob.topic_title || "No Category"} · {prob.sample_count}{" "}
                    sample / {prob.hidden_count} hidden
                  </Text>
                </Box>
                <Flex gap={2}>
                  <Link to={`/practice/${prob.slug}`}>
                    <Button size="xs" variant="outline" colorScheme="gray">
                      View
                    </Button>
                  </Link>
                  <Link to={`/practice/edit/${prob.slug}`}>
                    <Button
                      size="xs"
                      colorScheme="cyan"
                      onClick={() => setActiveView("editor")}
                    >
                      Edit
                    </Button>
                  </Link>
                </Flex>
              </Flex>
            ))}
          </Box>
        ) : activeView === "preview" ? (
          /* Codeforces-Style Live Preview */
          <Box
            bg="#1D2026"
            borderRadius="12px"
            border="1px solid rgba(255,255,255,0.1)"
            p={{ base: 5, md: 8 }}
          >
            <Box
              textAlign="center"
              borderBottom="1px solid rgba(255,255,255,0.1)"
              pb={5}
              mb={6}
            >
              <Heading fontSize="2xl" mb={2}>
                {title || "Untitled Problem"}
              </Heading>
              <Text fontSize="sm" color="gray.300">
                time limit per test: {(Number(timeLimitMs) / 1000).toFixed(1)}{" "}
                seconds · memory limit per test: {memoryLimitMb} megabytes
              </Text>
              <Flex justify="center" gap={2} mt={3} wrap="wrap">
                <Badge
                  colorScheme={
                    difficulty === "Easy"
                      ? "green"
                      : difficulty === "Medium"
                      ? "yellow"
                      : "red"
                  }
                >
                  {difficulty}
                </Badge>
                {categoryLabel && (
                  <Badge colorScheme="cyan">{categoryLabel}</Badge>
                )}
                <Badge colorScheme="purple">
                  {hiddenCases.length} Hidden Testcase(s)
                </Badge>
              </Flex>
            </Box>

            <Box className="coding-markdown" mb={6}>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {description ||
                  "_Problem statement preview will appear here..._"}
              </ReactMarkdown>
            </Box>

            {inputFormat && (
              <Box mb={5}>
                <Heading size="sm" color="#58CDFF" mb={2}>
                  Input
                </Heading>
                <Box className="coding-markdown">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {inputFormat}
                  </ReactMarkdown>
                </Box>
              </Box>
            )}

            {outputFormat && (
              <Box mb={5}>
                <Heading size="sm" color="#58CDFF" mb={2}>
                  Output
                </Heading>
                <Box className="coding-markdown">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {outputFormat}
                  </ReactMarkdown>
                </Box>
              </Box>
            )}

            {constraints && (
              <Box mb={6}>
                <Heading size="sm" color="#58CDFF" mb={2}>
                  Constraints
                </Heading>
                <Box className="coding-markdown">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {constraints}
                  </ReactMarkdown>
                </Box>
              </Box>
            )}

            <Box>
              <Heading size="sm" color="#58CDFF" mb={3}>
                Examples
              </Heading>
              {sampleCases.map((tc, i) => (
                <Box
                  key={i}
                  bg="#14161A"
                  border="1px solid rgba(255,255,255,0.12)"
                  borderRadius="8px"
                  mb={4}
                  overflow="hidden"
                >
                  <SimpleGrid columns={{ base: 1, md: 2 }}>
                    <Box
                      p={3}
                      borderRight={{ md: "1px solid rgba(255,255,255,0.1)" }}
                      borderBottom={{
                        base: "1px solid rgba(255,255,255,0.1)",
                        md: "none",
                      }}
                    >
                      <Text
                        fontSize="xs"
                        fontWeight="bold"
                        color="gray.400"
                        mb={1}
                      >
                        Input #{i + 1}
                      </Text>
                      <pre className="text-xs text-gray-100 whitespace-pre-wrap font-mono">
                        {tc.inputData || "(empty)"}
                      </pre>
                    </Box>
                    <Box p={3}>
                      <Text
                        fontSize="xs"
                        fontWeight="bold"
                        color="gray.400"
                        mb={1}
                      >
                        Output #{i + 1}
                      </Text>
                      <pre className="text-xs text-gray-100 whitespace-pre-wrap font-mono">
                        {tc.expectedOutput || "(empty)"}
                      </pre>
                    </Box>
                  </SimpleGrid>
                  {tc.explanation && (
                    <Box
                      px={3}
                      py={2}
                      bg="rgba(255,255,255,0.03)"
                      borderTop="1px solid rgba(255,255,255,0.08)"
                    >
                      <Text
                        fontSize="xs"
                        color="gray.300"
                        whiteSpace="pre-wrap"
                      >
                        <b>Note:</b> {tc.explanation}
                      </Text>
                    </Box>
                  )}
                </Box>
              ))}
            </Box>
          </Box>
        ) : (
          /* Editor Form */
          <form onSubmit={handleSubmit}>
            {/* Section 1: Problem Identity & Category */}
            <Box
              bg="#1D2026"
              p={6}
              borderRadius="12px"
              border="1px solid rgba(255,255,255,0.08)"
              mb={6}
            >
              <Heading size="md" mb={4} color="#58CDFF">
                1. Problem Details &amp; Category
              </Heading>
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} mb={4}>
                <FormControl isRequired>
                  <FormLabel fontSize="sm">Problem Title</FormLabel>
                  <Input
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g. Maximum Subarray Sum"
                    bg="#14161A"
                    borderColor="whiteAlpha.200"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel fontSize="sm">URL Slug</FormLabel>
                  <Input
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(e.target.value);
                    }}
                    placeholder="auto-generated-from-title"
                    bg="#14161A"
                    borderColor="whiteAlpha.200"
                  />
                </FormControl>
              </SimpleGrid>

              <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4} mb={4}>
                {/* Level */}
                <FormControl>
                  <FormLabel fontSize="sm">Module / Level</FormLabel>
                  <Select
                    value={levelId}
                    onChange={(e) => handleLevelChange(e.target.value)}
                    bg="#14161A"
                    borderColor="whiteAlpha.200"
                  >
                    <option value="" style={{ background: "#1D2026" }}>
                      -- No Level --
                    </option>
                    {categories.map((lvl) => (
                      <option
                        key={lvl.Number}
                        value={lvl.Number}
                        style={{ background: "#1D2026" }}
                      >
                        Level {lvl.Number}: {lvl.Level_title}
                      </option>
                    ))}
                  </Select>
                </FormControl>

                {/* Topic / Category */}
                <FormControl>
                  <Flex justify="space-between" align="center" mb={1}>
                    <FormLabel fontSize="sm" mb={0}>
                      Category (Topic)
                    </FormLabel>
                    {levelId !== "" && (
                      <Button
                        type="button"
                        size="xs"
                        variant="link"
                        color="#58CDFF"
                        onClick={() => {
                          setCreatingTopic((v) => !v);
                          setCreatingSubtopic(false);
                        }}
                      >
                        {creatingTopic ? "Use existing" : "+ New Category"}
                      </Button>
                    )}
                  </Flex>
                  {creatingTopic ? (
                    <Input
                      value={newTopicTitle}
                      onChange={(e) => setNewTopicTitle(e.target.value)}
                      placeholder="New category name (e.g. Graphs)"
                      bg="#14161A"
                      borderColor="#58CDFF"
                    />
                  ) : (
                    <Select
                      value={topicId}
                      onChange={(e) => handleTopicChange(e.target.value)}
                      bg="#14161A"
                      borderColor="whiteAlpha.200"
                      isDisabled={levelId === ""}
                    >
                      <option value="" style={{ background: "#1D2026" }}>
                        -- Select Category --
                      </option>
                      {availableTopics.map((t) => (
                        <option
                          key={t.id}
                          value={t.id}
                          style={{ background: "#1D2026" }}
                        >
                          {t.Topic_title}
                        </option>
                      ))}
                    </Select>
                  )}
                </FormControl>

                {/* SubTopic */}
                <FormControl>
                  <Flex justify="space-between" align="center" mb={1}>
                    <FormLabel fontSize="sm" mb={0}>
                      SubTopic (Optional)
                    </FormLabel>
                    {(topicId !== "" ||
                      (creatingTopic && newTopicTitle.trim() !== "")) && (
                      <Button
                        type="button"
                        size="xs"
                        variant="link"
                        color="#58CDFF"
                        onClick={() => setCreatingSubtopic((v) => !v)}
                      >
                        {creatingSubtopic ? "Use existing" : "+ New SubTopic"}
                      </Button>
                    )}
                  </Flex>
                  {creatingSubtopic ? (
                    <Input
                      value={newSubtopicTitle}
                      onChange={(e) => setNewSubtopicTitle(e.target.value)}
                      placeholder="New subtopic name"
                      bg="#14161A"
                      borderColor="#58CDFF"
                    />
                  ) : (
                    <Select
                      value={subtopicId}
                      onChange={(e) => setSubtopicId(e.target.value)}
                      bg="#14161A"
                      borderColor="whiteAlpha.200"
                      isDisabled={topicId === "" || creatingTopic}
                    >
                      <option value="" style={{ background: "#1D2026" }}>
                        -- Any / None --
                      </option>
                      {availableSubtopics.map((s) => (
                        <option
                          key={s.id}
                          value={s.id}
                          style={{ background: "#1D2026" }}
                        >
                          {s.sub_topic}
                        </option>
                      ))}
                    </Select>
                  )}
                </FormControl>
              </SimpleGrid>

              <SimpleGrid
                columns={{ base: 2, md: 5 }}
                spacing={4}
                alignItems="end"
              >
                <FormControl>
                  <FormLabel fontSize="sm">Difficulty</FormLabel>
                  <Select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    bg="#14161A"
                    borderColor="whiteAlpha.200"
                  >
                    <option value="Easy" style={{ background: "#1D2026" }}>
                      Easy
                    </option>
                    <option value="Medium" style={{ background: "#1D2026" }}>
                      Medium
                    </option>
                    <option value="Hard" style={{ background: "#1D2026" }}>
                      Hard
                    </option>
                  </Select>
                </FormControl>

                <FormControl>
                  <FormLabel fontSize="sm">Time Limit (ms)</FormLabel>
                  <Input
                    type="number"
                    min={250}
                    max={10000}
                    value={timeLimitMs}
                    onChange={(e) => setTimeLimitMs(e.target.value)}
                    bg="#14161A"
                    borderColor="whiteAlpha.200"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel fontSize="sm">Memory Limit (MB)</FormLabel>
                  <Input
                    type="number"
                    min={16}
                    max={1024}
                    value={memoryLimitMb}
                    onChange={(e) => setMemoryLimitMb(e.target.value)}
                    bg="#14161A"
                    borderColor="whiteAlpha.200"
                  />
                </FormControl>

                <FormControl>
                  <FormLabel fontSize="sm">Sort Order</FormLabel>
                  <Input
                    type="number"
                    min={0}
                    value={order}
                    onChange={(e) => setOrder(e.target.value)}
                    bg="#14161A"
                    borderColor="whiteAlpha.200"
                  />
                </FormControl>

                <FormControl display="flex" alignItems="center" pb={2}>
                  <Switch
                    id="is-published"
                    colorScheme="cyan"
                    isChecked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    mr={3}
                  />
                  <FormLabel htmlFor="is-published" mb={0} fontSize="sm">
                    Publish immediately
                  </FormLabel>
                </FormControl>
              </SimpleGrid>
            </Box>

            {/* Section 2: Problem Statement */}
            <Box
              bg="#1D2026"
              p={6}
              borderRadius="12px"
              border="1px solid rgba(255,255,255,0.08)"
              mb={6}
            >
              <Heading size="md" mb={4} color="#58CDFF">
                2. Problem Statement (Markdown supported)
              </Heading>

              <FormControl isRequired mb={4}>
                <FormLabel fontSize="sm">Statement / Description</FormLabel>
                <Textarea
                  rows={6}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the problem clearly. Supports **Markdown**, `inline code`, and lists."
                  bg="#14161A"
                  borderColor="whiteAlpha.200"
                />
              </FormControl>

              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} mb={4}>
                <FormControl>
                  <FormLabel fontSize="sm">Input Format</FormLabel>
                  <Textarea
                    rows={4}
                    value={inputFormat}
                    onChange={(e) => setInputFormat(e.target.value)}
                    placeholder="- First line contains integer `N`..."
                    bg="#14161A"
                    borderColor="whiteAlpha.200"
                  />
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="sm">Output Format</FormLabel>
                  <Textarea
                    rows={4}
                    value={outputFormat}
                    onChange={(e) => setOutputFormat(e.target.value)}
                    placeholder="Print a single integer..."
                    bg="#14161A"
                    borderColor="whiteAlpha.200"
                  />
                </FormControl>
              </SimpleGrid>

              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                <FormControl>
                  <FormLabel fontSize="sm">Constraints</FormLabel>
                  <Textarea
                    rows={3}
                    value={constraints}
                    onChange={(e) => setConstraints(e.target.value)}
                    placeholder="- `1 <= N <= 10^5`"
                    bg="#14161A"
                    borderColor="whiteAlpha.200"
                  />
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="sm">Editorial Hint (Optional)</FormLabel>
                  <Textarea
                    rows={3}
                    value={hints}
                    onChange={(e) => setHints(e.target.value)}
                    placeholder="Optional approach hint shown when user clicks Hints..."
                    bg="#14161A"
                    borderColor="whiteAlpha.200"
                  />
                </FormControl>
              </SimpleGrid>
            </Box>

            {/* Section 3: Example Testcases */}
            <Box
              bg="#1D2026"
              p={6}
              borderRadius="12px"
              border="1px solid rgba(255,255,255,0.08)"
              mb={6}
            >
              <Flex justify="space-between" align="center" mb={4}>
                <Box>
                  <Heading size="md" color="#58CDFF">
                    3. Example Testcases (Handwritten · Visible to Users)
                  </Heading>
                  <Text fontSize="xs" color="gray.400">
                    Shown under Examples on the problem page and used by the Run
                    button. Press Enter to add multiple lines.
                  </Text>
                </Box>
                <Button
                  type="button"
                  size="sm"
                  leftIcon={<FaPlus />}
                  colorScheme="cyan"
                  variant="outline"
                  onClick={() =>
                    setSampleCases((prev) => [...prev, emptySample()])
                  }
                >
                  Add Example
                </Button>
              </Flex>

              {sampleCases.map((tc, idx) => (
                <Box
                  key={idx}
                  p={4}
                  bg="#14161A"
                  borderRadius="10px"
                  border="1px solid rgba(255,255,255,0.1)"
                  mb={3}
                >
                  <Flex justify="space-between" align="center" mb={2}>
                    <Text fontSize="sm" fontWeight="bold" color="gray.200">
                      Example #{idx + 1}
                    </Text>
                    {sampleCases.length > 1 && (
                      <Button
                        type="button"
                        size="xs"
                        colorScheme="red"
                        variant="ghost"
                        leftIcon={<FaTrash />}
                        onClick={() =>
                          setSampleCases((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                      >
                        Remove
                      </Button>
                    )}
                  </Flex>
                  <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3} mb={2}>
                    <Textarea
                      className="tc-multiline"
                      rows={4}
                      h="auto"
                      minH="96px"
                      resize="vertical"
                      fontFamily="monospace"
                      fontSize="sm"
                      placeholder={
                        "Example Input (stdin)\ne.g.\n5 3\n1 2 8 4 9"
                      }
                      value={tc.inputData}
                      onChange={(e) =>
                        updateCase(
                          setSampleCases,
                          idx,
                          "inputData",
                          e.target.value
                        )
                      }
                      onKeyDown={stopEnterPropagation}
                      bg="#1D2026"
                      borderColor="whiteAlpha.200"
                    />
                    <Textarea
                      className="tc-multiline"
                      rows={4}
                      h="auto"
                      minH="96px"
                      resize="vertical"
                      fontFamily="monospace"
                      fontSize="sm"
                      placeholder="Expected Output (stdout)"
                      value={tc.expectedOutput}
                      onChange={(e) =>
                        updateCase(
                          setSampleCases,
                          idx,
                          "expectedOutput",
                          e.target.value
                        )
                      }
                      onKeyDown={stopEnterPropagation}
                      bg="#1D2026"
                      borderColor="whiteAlpha.200"
                    />
                  </SimpleGrid>
                  <Textarea
                    rows={2}
                    h="auto"
                    minH="64px"
                    resize="vertical"
                    size="sm"
                    placeholder="Explanation (optional, supports multiple lines)"
                    value={tc.explanation}
                    onChange={(e) =>
                      updateCase(
                        setSampleCases,
                        idx,
                        "explanation",
                        e.target.value
                      )
                    }
                    onKeyDown={stopEnterPropagation}
                    bg="#1D2026"
                    borderColor="whiteAlpha.200"
                  />
                </Box>
              ))}
            </Box>

            {/* Section 4: Hidden Testcases */}
            <Box
              bg="#1D2026"
              p={6}
              borderRadius="12px"
              border="1px solid rgba(255,255,255,0.08)"
              mb={6}
            >
              <Flex
                justify="space-between"
                align={{ base: "flex-start", md: "center" }}
                direction={{ base: "column", md: "row" }}
                gap={3}
                mb={4}
              >
                <Box>
                  <Flex align="center" gap={2}>
                    <FaLock color="#F59E0B" />
                    <Heading size="md" color="#58CDFF">
                      4. Hidden Testcases (Judge Only)
                    </Heading>
                  </Flex>
                  <Text fontSize="xs" color="gray.400">
                    Never exposed to students. Generate with a script + solution
                    code, bulk-import paired <code>1.in</code> /{" "}
                    <code>1.out</code> files, or add manually.
                  </Text>
                </Box>
                <Flex gap={2}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".in,.inp,.out,.ans,.txt"
                    style={{ display: "none" }}
                    onChange={handleBulkTestcaseFiles}
                  />
                  <Button
                    type="button"
                    size="sm"
                    leftIcon={<FaFileUpload />}
                    colorScheme="yellow"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Import .in / .out Files
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    leftIcon={<FaPlus />}
                    colorScheme="cyan"
                    variant="outline"
                    onClick={() =>
                      setHiddenCases((prev) => [...prev, emptyHidden()])
                    }
                  >
                    Add Hidden Case
                  </Button>
                </Flex>
              </Flex>

              {/* Auto-Generate Hidden Testcases Panel */}
              <Box
                p={4}
                mb={5}
                bg="#14161A"
                borderRadius="10px"
                border="1px solid rgba(88, 205, 255, 0.25)"
              >
                <Flex
                  justify="space-between"
                  align={{ base: "flex-start", md: "center" }}
                  direction={{ base: "column", md: "row" }}
                  gap={3}
                  mb={3}
                >
                  <Box>
                    <Flex align="center" gap={2}>
                      <FaMagic color="#58CDFF" />
                      <Text fontSize="sm" fontWeight="bold" color="white">
                        Auto-Generate Hidden Testcases from Solution Code
                      </Text>
                    </Flex>
                    <Text fontSize="xs" color="gray.400">
                      Generate varied inputs via Python script (or batch custom
                      inputs) and automatically compute expected outputs using
                      your reference solution.
                    </Text>
                  </Box>
                  <Flex gap={2}>
                    <Button
                      type="button"
                      size="xs"
                      bg={generatorMode === "script" ? "#58CDFF" : "#1D2026"}
                      color={generatorMode === "script" ? "black" : "gray.200"}
                      onClick={() => setGeneratorMode("script")}
                    >
                      Generator Script
                    </Button>
                    <Button
                      type="button"
                      size="xs"
                      bg={generatorMode === "batch" ? "#58CDFF" : "#1D2026"}
                      color={generatorMode === "batch" ? "black" : "gray.200"}
                      onClick={() => setGeneratorMode("batch")}
                    >
                      Batch Inputs ({batchInputsList.length})
                    </Button>
                  </Flex>
                </Flex>

                <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={4} mb={3}>
                  {generatorMode === "script" ? (
                    <Box>
                      <Flex
                        justify="space-between"
                        align="center"
                        mb={1.5}
                        gap={2}
                      >
                        <Text
                          fontSize="xs"
                          fontWeight="semibold"
                          color="gray.300"
                        >
                          Python 3 Generator Script (
                          <code>generate(case_index)</code> or{" "}
                          <code>print()</code>)
                        </Text>
                        <Flex align="center" gap={2}>
                          <Text fontSize="xs" color="gray.400">
                            Cases:
                          </Text>
                          <Input
                            type="number"
                            size="xs"
                            w="64px"
                            min={1}
                            max={30}
                            value={generateCount}
                            onChange={(e) => setGenerateCount(e.target.value)}
                            bg="#1D2026"
                            borderColor="whiteAlpha.200"
                          />
                        </Flex>
                      </Flex>
                      <Textarea
                        className="tc-multiline"
                        rows={8}
                        h="auto"
                        minH="175px"
                        resize="vertical"
                        fontFamily="monospace"
                        fontSize="xs"
                        value={generatorCode}
                        onChange={(e) => setGeneratorCode(e.target.value)}
                        onKeyDown={stopEnterPropagation}
                        bg="#1D2026"
                        borderColor="whiteAlpha.200"
                      />
                    </Box>
                  ) : (
                    <Box>
                      <Text
                        fontSize="xs"
                        fontWeight="semibold"
                        color="gray.300"
                        mb={1.5}
                      >
                        Batch Test Inputs (separate each testcase with{" "}
                        <code>---</code> on its own line)
                      </Text>
                      <Textarea
                        className="tc-multiline"
                        rows={8}
                        h="auto"
                        minH="175px"
                        resize="vertical"
                        fontFamily="monospace"
                        fontSize="xs"
                        placeholder={"5 3\n1 2 8 4 9\n---\n6 4\n0 3 4 7 10 9"}
                        value={batchInputsText}
                        onChange={(e) => setBatchInputsText(e.target.value)}
                        onKeyDown={stopEnterPropagation}
                        bg="#1D2026"
                        borderColor="whiteAlpha.200"
                      />
                    </Box>
                  )}

                  <Box>
                    <Flex
                      justify="space-between"
                      align="center"
                      mb={1.5}
                      gap={2}
                    >
                      <Text
                        fontSize="xs"
                        fontWeight="semibold"
                        color="gray.300"
                      >
                        Reference Solution Code (auto-computes Expected Outputs)
                      </Text>
                      <Select
                        size="xs"
                        w="175px"
                        bg="#1D2026"
                        borderColor="whiteAlpha.200"
                        value={solutionLanguage}
                        onChange={(e) => setSolutionLanguage(e.target.value)}
                      >
                        <option
                          value="python"
                          style={{ background: "#1D2026" }}
                        >
                          Python 3
                        </option>
                        <option value="cpp" style={{ background: "#1D2026" }}>
                          C++ (G++ 17)
                        </option>
                        <option value="java" style={{ background: "#1D2026" }}>
                          Java
                        </option>
                        <option
                          value="javascript"
                          style={{ background: "#1D2026" }}
                        >
                          JavaScript (Node.js)
                        </option>
                      </Select>
                    </Flex>
                    <Textarea
                      className="tc-multiline"
                      rows={8}
                      h="auto"
                      minH="175px"
                      resize="vertical"
                      fontFamily="monospace"
                      fontSize="xs"
                      placeholder="Paste your accepted reference solution here..."
                      value={solutionCode}
                      onChange={(e) => setSolutionCode(e.target.value)}
                      onKeyDown={stopEnterPropagation}
                      bg="#1D2026"
                      borderColor="whiteAlpha.200"
                    />
                  </Box>
                </SimpleGrid>

                {generatorErrorMsg && (
                  <Box
                    mb={3}
                    p={3}
                    borderRadius="8px"
                    bg="rgba(239, 68, 68, 0.14)"
                    border="1px solid rgba(239, 68, 68, 0.4)"
                  >
                    <pre className="text-xs text-red-200 whitespace-pre-wrap font-mono">
                      {generatorErrorMsg}
                    </pre>
                  </Box>
                )}

                <Flex
                  justify="space-between"
                  align="center"
                  wrap="wrap"
                  gap={3}
                >
                  <FormControl display="flex" alignItems="center" w="auto">
                    <Switch
                      id="replace-hidden-toggle"
                      size="sm"
                      colorScheme="cyan"
                      isChecked={replaceHiddenOnGenerate}
                      onChange={(e) =>
                        setReplaceHiddenOnGenerate(e.target.checked)
                      }
                      mr={2}
                    />
                    <FormLabel
                      htmlFor="replace-hidden-toggle"
                      mb={0}
                      fontSize="xs"
                      color="gray.300"
                    >
                      Replace existing hidden cases on generate
                    </FormLabel>
                  </FormControl>

                  <Button
                    type="button"
                    size="sm"
                    leftIcon={<FaMagic />}
                    bg="#58CDFF"
                    color="black"
                    fontWeight="bold"
                    _hover={{ bg: "#34AAFF", color: "white" }}
                    isLoading={generatingCases}
                    loadingText="Generating..."
                    onClick={handleGenerateHiddenTestcases}
                  >
                    Generate Inputs &amp; Outputs
                  </Button>
                </Flex>
              </Box>

              {hiddenCases.length === 0 ? (
                <Text fontSize="sm" color="gray.400">
                  No hidden testcases added yet. Use the generator above, import{" "}
                  <code>.in</code> / <code>.out</code> pairs, or click
                  &ldquo;Add Hidden Case&rdquo;.
                </Text>
              ) : (
                hiddenCases.map((tc, idx) => (
                  <Box
                    key={idx}
                    p={4}
                    bg="#14161A"
                    borderRadius="10px"
                    border="1px solid rgba(255,255,255,0.1)"
                    mb={3}
                  >
                    <Flex justify="space-between" align="center" mb={2}>
                      <Text fontSize="sm" fontWeight="bold" color="gray.200">
                        Hidden Test #{idx + 1}
                      </Text>
                      <Button
                        type="button"
                        size="xs"
                        colorScheme="red"
                        variant="ghost"
                        leftIcon={<FaTrash />}
                        onClick={() =>
                          setHiddenCases((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                      >
                        Remove
                      </Button>
                    </Flex>
                    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={3}>
                      <Textarea
                        className="tc-multiline"
                        rows={4}
                        h="auto"
                        minH="96px"
                        resize="vertical"
                        fontFamily="monospace"
                        fontSize="sm"
                        placeholder="Hidden Input (stdin)"
                        value={tc.inputData}
                        onChange={(e) =>
                          updateCase(
                            setHiddenCases,
                            idx,
                            "inputData",
                            e.target.value
                          )
                        }
                        onKeyDown={stopEnterPropagation}
                        bg="#1D2026"
                        borderColor="whiteAlpha.200"
                      />
                      <Textarea
                        className="tc-multiline"
                        rows={4}
                        h="auto"
                        minH="96px"
                        resize="vertical"
                        fontFamily="monospace"
                        fontSize="sm"
                        placeholder="Expected Output (stdout)"
                        value={tc.expectedOutput}
                        onChange={(e) =>
                          updateCase(
                            setHiddenCases,
                            idx,
                            "expectedOutput",
                            e.target.value
                          )
                        }
                        onKeyDown={stopEnterPropagation}
                        bg="#1D2026"
                        borderColor="whiteAlpha.200"
                      />
                    </SimpleGrid>
                  </Box>
                ))
              )}
            </Box>

            {/* Submit Bar */}
            <Flex justify="space-between" align="center" wrap="wrap" gap={4}>
              {isEditMode ? (
                <Button
                  type="button"
                  colorScheme="red"
                  variant="outline"
                  leftIcon={<FaTrash />}
                  isLoading={deleting}
                  onClick={handleDelete}
                >
                  Delete Problem
                </Button>
              ) : (
                <Box />
              )}

              <Flex gap={3}>
                <Button
                  type="button"
                  variant="outline"
                  colorScheme="gray"
                  leftIcon={<FaEye />}
                  onClick={() => setActiveView("preview")}
                >
                  Preview Statement
                </Button>
                <Button
                  type="submit"
                  bg="#58CDFF"
                  color="black"
                  fontWeight="bold"
                  leftIcon={isEditMode ? <FaSave /> : <FaCheck />}
                  _hover={{ bg: "#34AAFF", color: "white" }}
                  isLoading={saving}
                >
                  {isEditMode ? "Save Changes" : "Upload & Publish Problem"}
                </Button>
              </Flex>
            </Flex>
          </form>
        )}
      </Box>
    </Box>
  );
};

export default AdminProblemUpload;
