import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  Text,
  Textarea,
  useToast,
} from "@chakra-ui/react";
import {
  FaArrowLeft,
  FaComments,
  FaEdit,
  FaThumbsDown,
  FaThumbsUp,
  FaTrash,
} from "react-icons/fa";
import {
  addBlogComment,
  deleteBlog,
  deleteBlogComment,
  getBlogDetail,
  listBlogs,
  voteBlog,
} from "../../api/blog";
import useAuth from "../../hooks/useAuth";
import Loader from "../Loader";
import "../Coding/coding.css";

function formatBlogDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch (e) {
    return "";
  }
}

export default function BlogDetail() {
  const { blogId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();

  const [post, setPost] = useState(null);
  const [recentPosts, setRecentPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  const loadPost = useCallback(async () => {
    setLoading(true);
    try {
      const [detailData, recentData] = await Promise.all([
        getBlogDetail(blogId),
        listBlogs({ page: 1 }).catch(() => ({ results: [] })),
      ]);
      setPost(detailData);
      setRecentPosts(
        (recentData?.results || []).filter((p) => String(p.id) !== String(blogId)).slice(0, 5)
      );
      setErrorMsg("");
    } catch (err) {
      setErrorMsg("Blog article not found or unavailable.");
      setPost(null);
    } finally {
      setLoading(false);
    }
  }, [blogId]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  const handleVote = async (value) => {
    if (!user) {
      toast({
        title: "Login required",
        description: "Please log in to like or dislike articles.",
        status: "info",
        duration: 2500,
      });
      return;
    }
    try {
      const res = await voteBlog(blogId, value);
      /* eslint-disable camelcase */
      setPost((prev) =>
        prev
          ? {
              ...prev,
              likes_count: res.likes_count,
              dislikes_count: res.dislikes_count,
              user_vote: res.user_vote,
            }
          : prev
      );
      /* eslint-enable camelcase */
    } catch (err) {
      toast({ title: "Could not update vote", status: "error", duration: 2000 });
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    if (!commentText.trim()) return;
    setSubmittingComment(true);
    try {
      const newComment = await addBlogComment(blogId, commentText.trim());
      /* eslint-disable camelcase */
      setPost((prev) =>
        prev
          ? {
              ...prev,
              comments: [...(prev.comments || []), newComment],
              comments_count: (prev.comments_count || 0) + 1,
            }
          : prev
      );
      /* eslint-enable camelcase */
      setCommentText("");
      toast({ title: "Comment posted", status: "success", duration: 2000 });
    } catch (err) {
      toast({
        title: "Failed to post comment",
        description: err?.response?.data?.detail || "Please try again.",
        status: "error",
        duration: 2500,
      });
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await deleteBlogComment(blogId, commentId);
      /* eslint-disable camelcase */
      setPost((prev) =>
        prev
          ? {
              ...prev,
              comments: (prev.comments || []).filter((c) => c.id !== commentId),
              comments_count: Math.max(0, (prev.comments_count || 1) - 1),
            }
          : prev
      );
      /* eslint-enable camelcase */
    } catch (err) {
      toast({ title: "Could not delete comment", status: "error", duration: 2000 });
    }
  };

  const handleDeletePost = async () => {
    if (!window.confirm("Delete this blog post permanently?")) return;
    try {
      await deleteBlog(blogId);
      toast({ title: "Post deleted", status: "info", duration: 2000 });
      navigate("/blog");
    } catch (err) {
      toast({ title: "Failed to delete post", status: "error", duration: 2500 });
    }
  };

  if (loading) return <Loader />;

  if (errorMsg || !post) {
    return (
      <Box className="coding-scope" minH="92vh" mt="8vh" bg="#16181D" color="white" p={8}>
        <Box maxW="800px" mx="auto" bg="#23272F" p={8} rounded="xl" textAlign="center">
          <Heading fontSize="xl" mb={3}>
            Article Not Found
          </Heading>
          <Text color="gray.400" mb={5}>
            {errorMsg}
          </Text>
          <Link to="/blog">
            <Button leftIcon={<FaArrowLeft />} bg="#58CDFF" color="black" fontWeight="bold">
              Back to Blogs
            </Button>
          </Link>
        </Box>
      </Box>
    );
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
      <Flex
        maxW="1320px"
        mx="auto"
        direction={{ base: "column", lg: "row" }}
        align="flex-start"
        gap={7}
      >
        {/* Main Article Column */}
        <Box
          flex="1"
          minW={0}
          w="100%"
          p={{ base: 5, md: 8 }}
          rounded="16px"
          bg="#23272F"
          border="1px solid rgba(255,255,255,0.09)"
        >
          <Flex justify="space-between" align="center" wrap="wrap" gap={3} mb={5}>
            <Link to="/blog">
              <Button
                size="xs"
                variant="ghost"
                color="#58CDFF"
                leftIcon={<FaArrowLeft />}
                _hover={{ bg: "whiteAlpha.100" }}
              >
                All Blog Posts
              </Button>
            </Link>

            {post.can_edit && (
              <Flex gap={2}>
                <Link to={`/blog/edit/${post.id}`}>
                  <Button
                    size="xs"
                    leftIcon={<FaEdit />}
                    bg="#19486A"
                    color="#58CDFF"
                    _hover={{ bg: "#215C85" }}
                  >
                    Edit
                  </Button>
                </Link>
                <Button
                  size="xs"
                  leftIcon={<FaTrash />}
                  colorScheme="red"
                  variant="outline"
                  onClick={handleDeletePost}
                >
                  Delete
                </Button>
              </Flex>
            )}
          </Flex>

          <Heading fontSize={{ base: "2xl", md: "3xl" }} fontWeight="extrabold" lineHeight="1.3">
            {post.title}
          </Heading>

          <Flex align="center" wrap="wrap" gap={4} mt={4} pb={5} borderBottom="1px solid rgba(255,255,255,0.08)">
            <Flex align="center" gap={2.5}>
              <Avatar
                size="sm"
                name={post.author?.name || post.author?.username}
                src={post.author?.avatar || undefined}
              />
              <Box>
                <Text fontSize="sm" fontWeight="bold" color="white">
                  {post.author?.name || post.author?.username}
                </Text>
                <Text fontSize="xs" color="gray.400">
                  @{post.author?.username} · {formatBlogDate(post.created_at)}
                </Text>
              </Box>
            </Flex>

            {post.tags?.length > 0 && (
              <Flex gap={1.5} wrap="wrap" ml={{ base: 0, sm: "auto" }}>
                {post.tags.map((tg) => (
                  <Link key={tg} to="/blog">
                    <Badge
                      bg="#16181D"
                      color="cyan.200"
                      fontSize="xs"
                      px={2.5}
                      py={1}
                      textTransform="none"
                      border="1px solid rgba(88,205,255,0.25)"
                    >
                      #{tg}
                    </Badge>
                  </Link>
                ))}
              </Flex>
            )}
          </Flex>

          {/* Article Body (supports both legacy HTML & Markdown safely) */}
          <Box
            mt={6}
            className="text-gray-200 leading-relaxed"
            sx={{
              "& h1, & h2, & h3, & h4": {
                color: "#FFFFFF",
                fontWeight: "bold",
                marginTop: "1.25rem",
                marginBottom: "0.6rem",
              },
              "& h1": { fontSize: "1.65rem" },
              "& h2": { fontSize: "1.35rem" },
              "& h3": { fontSize: "1.15rem" },
              "& p": { marginBottom: "0.85rem", lineHeight: "1.8" },
              "& ul, & ol": { paddingLeft: "1.5rem", marginBottom: "0.85rem" },
              "& li": { listStyleType: "disc", marginBottom: "0.3rem" },
              "& a": { color: "#58CDFF", textDecoration: "underline" },
              "& img": {
                maxWidth: "100%",
                height: "auto",
                borderRadius: "10px",
                marginY: "1rem",
              },
              "& pre": {
                backgroundColor: "#16181D",
                padding: "1rem",
                borderRadius: "8px",
                overflowX: "auto",
                marginY: "0.9rem",
                border: "1px solid rgba(255,255,255,0.1)",
              },
              "& code": {
                backgroundColor: "#16181D",
                color: "#58CDFF",
                padding: "2px 6px",
                borderRadius: "4px",
                fontSize: "0.9em",
              },
              "& blockquote": {
                borderLeft: "3px solid #58CDFF",
                paddingLeft: "1rem",
                color: "#CBD5E1",
                fontStyle: "italic",
              },
            }}
          >
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
              {post.description || ""}
            </ReactMarkdown>
          </Box>

          {/* Like / Dislike Bar */}
          <Flex
            align="center"
            gap={3}
            mt={8}
            pt={5}
            borderTop="1px solid rgba(255,255,255,0.08)"
          >
            <Button
              size="sm"
              leftIcon={<FaThumbsUp />}
              bg={post.user_vote === "like" ? "#58CDFF" : "#16181D"}
              color={post.user_vote === "like" ? "black" : "gray.200"}
              border="1px solid rgba(255,255,255,0.12)"
              onClick={() => handleVote(true)}
            >
              Like ({post.likes_count || 0})
            </Button>
            <Button
              size="sm"
              leftIcon={<FaThumbsDown />}
              bg={post.user_vote === "dislike" ? "red.400" : "#16181D"}
              color={post.user_vote === "dislike" ? "black" : "gray.200"}
              border="1px solid rgba(255,255,255,0.12)"
              onClick={() => handleVote(false)}
            >
              Dislike ({post.dislikes_count || 0})
            </Button>
          </Flex>

          {/* Comments & Replies */}
          <Box mt={8} pt={6} borderTop="1px solid rgba(255,255,255,0.08)">
            <Flex align="center" gap={2} mb={4}>
              <FaComments color="#58CDFF" />
              <Heading fontSize="lg">
                Discussion ({(post.comments?.length || 0) + (post.replies?.length || 0)})
              </Heading>
            </Flex>

            <form onSubmit={handleAddComment}>
              <Textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={
                  user ? "Add a comment to this article..." : "Log in to post a comment..."
                }
                bg="#16181D"
                borderColor="rgba(255,255,255,0.14)"
                mb={3}
                rows={3}
              />
              <Button
                type="submit"
                size="sm"
                bg="#58CDFF"
                color="black"
                fontWeight="bold"
                isLoading={submittingComment}
              >
                {user ? "Post Comment" : "Login to Comment"}
              </Button>
            </form>

            <Flex direction="column" gap={3} mt={6}>
              {(post.comments || []).map((c) => (
                <Box
                  key={`c-${c.id}`}
                  p={4}
                  rounded="lg"
                  bg="#16181D"
                  border="1px solid rgba(255,255,255,0.07)"
                >
                  <Flex justify="space-between" align="center" mb={1.5}>
                    <Flex align="center" gap={2}>
                      <Avatar
                        size="xs"
                        name={c.author?.name || c.author?.username}
                        src={c.author?.avatar || undefined}
                      />
                      <Text fontSize="xs" fontWeight="bold" color="#58CDFF">
                        @{c.author?.username}
                      </Text>
                      <Text fontSize="xs" color="gray.500">
                        · {formatBlogDate(c.created_at)}
                      </Text>
                    </Flex>
                    {user &&
                      (user.username === c.author?.username || Number(user.role) !== 3) && (
                        <Button
                          size="xs"
                          variant="ghost"
                          color="red.300"
                          onClick={() => handleDeleteComment(c.id)}
                        >
                          Delete
                        </Button>
                      )}
                  </Flex>
                  <Text fontSize="sm" color="gray.200">
                    {c.body}
                  </Text>
                </Box>
              ))}

              {(post.replies || []).map((r) => (
                <Box
                  key={`r-${r.id}`}
                  p={4}
                  rounded="lg"
                  bg="#16181D"
                  border="1px solid rgba(88,205,255,0.15)"
                >
                  <Flex align="center" gap={2} mb={2}>
                    <Avatar
                      size="xs"
                      name={r.author?.name || r.author?.username}
                      src={r.author?.avatar || undefined}
                    />
                    <Text fontSize="xs" fontWeight="bold" color="#58CDFF">
                      @{r.author?.username}
                    </Text>
                    <Text fontSize="xs" color="gray.500">
                      · {formatBlogDate(r.created_at)}
                    </Text>
                  </Flex>
                  <Box className="text-sm text-gray-200">
                    <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                      {r.description || ""}
                    </ReactMarkdown>
                  </Box>
                </Box>
              ))}
            </Flex>
          </Box>
        </Box>

        {/* Sidebar: Recent Articles */}
        <Box
          w={{ base: "100%", lg: "340px" }}
          shrink={0}
          position={{ base: "static", lg: "sticky" }}
          top={{ lg: "10vh" }}
          p={5}
          rounded="16px"
          bg="#23272F"
          border="1px solid rgba(255,255,255,0.09)"
        >
          <Heading fontSize="md" mb={4} color="#58CDFF">
            Recent Articles
          </Heading>
          {recentPosts.length === 0 ? (
            <Text fontSize="sm" color="gray.400">
              No other articles yet.
            </Text>
          ) : (
            <Flex direction="column" gap={3}>
              {recentPosts.map((rp) => (
                <Link key={rp.id} to={`/blog/detail/${rp.id}`}>
                  <Box
                    p={3.5}
                    rounded="lg"
                    bg="#16181D"
                    border="1px solid rgba(255,255,255,0.06)"
                    _hover={{ borderColor: "#58CDFF" }}
                    transition="all 0.15s"
                  >
                    <Text fontSize="sm" fontWeight="bold" color="white" noOfLines={2}>
                      {rp.title}
                    </Text>
                    <Text fontSize="xs" color="gray.400" mt={1}>
                      @{rp.author?.username} · {formatBlogDate(rp.created_at)}
                    </Text>
                  </Box>
                </Link>
              ))}
            </Flex>
          )}
        </Box>
      </Flex>
    </Box>
  );
}
