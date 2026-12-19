import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  Input,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  Textarea,
  useToast,
} from "@chakra-ui/react";
import { FaArrowLeft, FaSave } from "react-icons/fa";
import { createBlog, getBlogDetail, updateBlog } from "../../api/blog";
import Loader from "../Loader";
import "../Coding/coding.css";

export default function BlogEditor() {
  const { blogId } = useParams();
  const isEdit = Boolean(blogId);
  const navigate = useNavigate();
  const toast = useToast();

  const [title, setTitle] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    setLoading(true);
    getBlogDetail(blogId)
      .then((data) => {
        setTitle(data.title || "");
        setDescription(data.description || "");
        setTagsInput((data.tags || []).join(", "));
      })
      .catch(() => {
        toast({
          title: "Could not load blog post",
          status: "error",
          duration: 2500,
        });
        navigate("/blog");
      })
      .finally(() => setLoading(false));
  }, [blogId, isEdit, navigate, toast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast({
        title: "Title and content are required",
        status: "warning",
        duration: 2500,
      });
      return;
    }

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description,
        tags,
      };
      const saved = isEdit
        ? await updateBlog(blogId, payload)
        : await createBlog(payload);
      toast({
        title: isEdit ? "Article updated!" : "Article published!",
        status: "success",
        duration: 2500,
      });
      navigate(`/blog/detail/${saved.id}`);
    } catch (err) {
      toast({
        title: "Save failed",
        description: err?.response?.data?.detail || "Please check your inputs.",
        status: "error",
        duration: 3000,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader />;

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
      <Box
        maxW="940px"
        mx="auto"
        p={{ base: 5, md: 8 }}
        rounded="16px"
        bg="#23272F"
        border="1px solid rgba(255,255,255,0.09)"
      >
        <Flex justify="space-between" align="center" mb={5}>
          <Link to={isEdit ? `/blog/detail/${blogId}` : "/blog"}>
            <Button size="xs" variant="ghost" color="#58CDFF" leftIcon={<FaArrowLeft />}>
              Back
            </Button>
          </Link>
        </Flex>

        <Heading fontSize="2xl" mb={6}>
          {isEdit ? "Edit Blog Article" : "Publish New Blog Article"}
        </Heading>

        <form onSubmit={handleSubmit}>
          <FormControl mb={4} isRequired>
            <FormLabel fontSize="sm" color="gray.300">
              Title
            </FormLabel>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              placeholder="e.g. RECap #12 Editorial: Graphs & DP"
              bg="#16181D"
              borderColor="rgba(255,255,255,0.14)"
            />
          </FormControl>

          <FormControl mb={5}>
            <FormLabel fontSize="sm" color="gray.300">
              Tags (comma-separated)
            </FormLabel>
            <Input
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="e.g. CP, Codeforces, RECap, Systems"
              bg="#16181D"
              borderColor="rgba(255,255,255,0.14)"
            />
          </FormControl>

          <FormControl mb={6} isRequired>
            <FormLabel fontSize="sm" color="gray.300">
              Article Body (Markdown &amp; safe HTML supported)
            </FormLabel>
            <Tabs colorScheme="cyan" variant="enclosed" size="sm">
              <TabList borderBottom="1px solid rgba(255,255,255,0.12)">
                <Tab _selected={{ color: "#58CDFF", bg: "#16181D" }}>Write</Tab>
                <Tab _selected={{ color: "#58CDFF", bg: "#16181D" }}>Preview</Tab>
              </TabList>
              <TabPanels>
                <TabPanel px={0}>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={14}
                    placeholder="Write your article in Markdown..."
                    bg="#16181D"
                    borderColor="rgba(255,255,255,0.14)"
                    fontFamily="mono"
                    fontSize="sm"
                  />
                </TabPanel>
                <TabPanel
                  bg="#16181D"
                  rounded="md"
                  p={5}
                  minH="300px"
                  border="1px solid rgba(255,255,255,0.1)"
                >
                  {description.trim() ? (
                    <Box
                      className="text-gray-200 leading-relaxed"
                      sx={{
                        "& h1, & h2, & h3": { fontWeight: "bold", color: "white", my: 3 },
                        "& p": { mb: 3 },
                        "& ul, & ol": { pl: 5, mb: 3 },
                        "& li": { listStyleType: "disc" },
                        "& code": { bg: "#23272F", color: "#58CDFF", px: 1.5, rounded: "sm" },
                      }}
                    >
                      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                        {description}
                      </ReactMarkdown>
                    </Box>
                  ) : (
                    <Text color="gray.500" fontSize="sm">
                      Nothing to preview yet.
                    </Text>
                  )}
                </TabPanel>
              </TabPanels>
            </Tabs>
          </FormControl>

          <Button
            type="submit"
            leftIcon={<FaSave />}
            bg="#58CDFF"
            color="black"
            fontWeight="bold"
            isLoading={submitting}
            _hover={{ bg: "#34AAFF", color: "white" }}
          >
            {isEdit ? "Save Changes" : "Publish Article"}
          </Button>
        </form>
      </Box>
    </Box>
  );
}
