import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  Input,
  InputGroup,
  InputLeftElement,
  SimpleGrid,
  Text,
} from "@chakra-ui/react";
import { SearchIcon } from "@chakra-ui/icons";
import {
  FaArrowLeft,
  FaArrowRight,
  FaComments,
  FaNewspaper,
  FaPen,
  FaThumbsUp,
} from "react-icons/fa";
import { getBlogTags, listBlogs } from "../../api/blog";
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

export default function BlogList() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [tags, setTags] = useState([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);
  const [activeTag, setActiveTag] = useState("All");
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    getBlogTags()
      .then((res) => setTags(res))
      .catch(() => {});
  }, []);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listBlogs({
        page,
        search: searchTerm,
        tag: activeTag,
      });
      setPosts(Array.isArray(data?.results) ? data.results : []);
      setTotalCount(data?.count || 0);
      setHasNext(Boolean(data?.next));
      setHasPrev(Boolean(data?.previous));
      setErrorMsg("");
    } catch (err) {
      setErrorMsg("Unable to load blog posts right now.");
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, activeTag]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearchTerm(searchInput);
  };

  if (loading && posts.length === 0) {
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
      <Box maxW="1320px" mx="auto">
        {/* Hero */}
        <Box
          p={{ base: 6, md: 8 }}
          mb={7}
          borderRadius="16px"
          bg="linear-gradient(135deg, rgba(25,72,106,0.45) 0%, rgba(22,24,29,0.95) 100%)"
          border="1px solid rgba(88, 205, 255, 0.3)"
        >
          <Flex
            direction={{ base: "column", md: "row" }}
            justify="space-between"
            align={{ base: "flex-start", md: "center" }}
            gap={5}
          >
            <Box maxW="760px">
              <Flex align="center" gap={2} mb={2}>
                <FaNewspaper color="#58CDFF" size={20} />
                <Badge colorScheme="cyan" variant="subtle">
                  RECURSION TECH BLOG &amp; EDITORIALS
                </Badge>
              </Flex>
              <Heading fontSize={{ base: "2xl", md: "4xl" }} fontWeight="extrabold">
                Engineering Blogs &amp; RECap Editorials
              </Heading>
              <Text color="gray.300" mt={2.5} lineHeight="1.7">
                Read contest editorials, RECap guides, competitive programming walkthroughs,
                and engineering write-ups authored by the RECursion NIT Durgapur community.
              </Text>
            </Box>

            <Flex gap={3} shrink={0}>
              <Link to={user ? "/blog/add" : "/login"}>
                <Button
                  leftIcon={<FaPen />}
                  bg="#58CDFF"
                  color="black"
                  fontWeight="bold"
                  _hover={{ bg: "#34AAFF", color: "white" }}
                >
                  {user ? "Write a Post" : "Login to Write"}
                </Button>
              </Link>
            </Flex>
          </Flex>
        </Box>

        {/* Search & Tag Filters */}
        <Flex
          direction={{ base: "column", md: "row" }}
          justify="space-between"
          align={{ base: "stretch", md: "center" }}
          gap={4}
          mb={6}
        >
          <Flex gap={2} wrap="wrap" align="center">
            <Button
              size="xs"
              onClick={() => {
                setActiveTag("All");
                setPage(1);
              }}
              bg={activeTag === "All" ? "#58CDFF" : "#23272F"}
              color={activeTag === "All" ? "black" : "gray.200"}
              fontWeight="bold"
              _hover={{ bg: activeTag === "All" ? "#34AAFF" : "#2D333E" }}
            >
              All ({totalCount})
            </Button>
            {tags.slice(0, 10).map((t) => {
              const active = activeTag.toLowerCase() === t.name.toLowerCase();
              return (
                <Button
                  key={t.id}
                  size="xs"
                  onClick={() => {
                    setActiveTag(t.name);
                    setPage(1);
                  }}
                  bg={active ? "#58CDFF" : "#23272F"}
                  color={active ? "black" : "gray.200"}
                  fontWeight={active ? "bold" : "medium"}
                  border="1px solid rgba(255,255,255,0.08)"
                  _hover={{ bg: active ? "#34AAFF" : "#2D333E" }}
                >
                  #{t.name} ({t.posts_count})
                </Button>
              );
            })}
          </Flex>

          <form onSubmit={handleSearchSubmit}>
            <Flex gap={2}>
              <InputGroup minW={{ base: "100%", sm: "260px" }} maxW={{ base: "100%", sm: "300px" }} size="sm">
                <InputLeftElement pointerEvents="none">
                  <SearchIcon color="gray.400" />
                </InputLeftElement>
                <Input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search articles, authors, tags..."
                  bg="#23272F"
                  borderColor="rgba(255,255,255,0.12)"
                  borderRadius="md"
                />
              </InputGroup>
              <Button type="submit" size="sm" bg="#19486A" color="#58CDFF">
                Search
              </Button>
            </Flex>
          </form>
        </Flex>

        {errorMsg && (
          <Box p={4} mb={6} rounded="md" bg="red.900" color="red.100">
            {errorMsg}
          </Box>
        )}

        {posts.length === 0 ? (
          <Box p={10} textAlign="center" bg="#23272F" rounded="xl">
            <Text color="gray.400">No blog posts matched your filter.</Text>
          </Box>
        ) : (
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
            {posts.map((post) => (
              <Flex
                key={post.id}
                direction="column"
                justify="space-between"
                p={6}
                rounded="14px"
                bg="#23272F"
                border="1px solid rgba(255,255,255,0.09)"
                _hover={{ borderColor: "#58CDFF", transform: "translateY(-2px)" }}
                transition="all 0.16s ease"
              >
                <Box>
                  <Flex align="center" justify="space-between" gap={2} mb={3}>
                    <Flex align="center" gap={2.5}>
                      <Avatar
                        size="xs"
                        name={post.author?.name || post.author?.username}
                        src={post.author?.avatar || undefined}
                      />
                      <Text fontSize="xs" color="#58CDFF" fontWeight="semibold">
                        @{post.author?.username}
                      </Text>
                    </Flex>
                    <Text fontSize="xs" color="gray.400">
                      {formatBlogDate(post.created_at)}
                    </Text>
                  </Flex>

                  <Link to={`/blog/detail/${post.id}`}>
                    <Heading
                      fontSize="xl"
                      color="white"
                      _hover={{ color: "#58CDFF" }}
                      transition="color 0.15s"
                    >
                      {post.title}
                    </Heading>
                  </Link>

                  <Text fontSize="sm" color="gray.300" mt={2.5} lineHeight="1.65">
                    {post.excerpt || "Read the full article on RECursion."}
                  </Text>

                  {post.tags?.length > 0 && (
                    <Flex gap={1.5} wrap="wrap" mt={4}>
                      {post.tags.map((tg) => (
                        <Badge
                          key={tg}
                          bg="#16181D"
                          color="cyan.200"
                          fontSize="11px"
                          px={2}
                          py={0.5}
                          textTransform="none"
                          border="1px solid rgba(88,205,255,0.22)"
                        >
                          #{tg}
                        </Badge>
                      ))}
                    </Flex>
                  )}
                </Box>

                <Flex
                  justify="space-between"
                  align="center"
                  mt={5}
                  pt={4}
                  borderTop="1px solid rgba(255,255,255,0.07)"
                >
                  <Flex gap={4} fontSize="xs" color="gray.400">
                    <Flex align="center" gap={1.5}>
                      <FaThumbsUp />
                      <span>{post.likes_count || 0}</span>
                    </Flex>
                    <Flex align="center" gap={1.5}>
                      <FaComments />
                      <span>{post.comments_count || 0}</span>
                    </Flex>
                  </Flex>

                  <Link to={`/blog/detail/${post.id}`}>
                    <Button
                      size="xs"
                      bg="#19486A"
                      color="#58CDFF"
                      rightIcon={<FaArrowRight />}
                      _hover={{ bg: "#58CDFF", color: "black" }}
                    >
                      Read Article
                    </Button>
                  </Link>
                </Flex>
              </Flex>
            ))}
          </SimpleGrid>
        )}

        {/* Pagination */}
        {(hasPrev || hasNext) && (
          <Flex justify="center" align="center" gap={4} mt={8}>
            <Button
              size="sm"
              leftIcon={<FaArrowLeft />}
              isDisabled={!hasPrev}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              bg="#23272F"
              color="white"
              _hover={{ bg: "#2D333E" }}
            >
              Previous
            </Button>
            <Text fontSize="sm" color="gray.400">
              Page {page}
            </Text>
            <Button
              size="sm"
              rightIcon={<FaArrowRight />}
              isDisabled={!hasNext}
              onClick={() => setPage((p) => p + 1)}
              bg="#23272F"
              color="white"
              _hover={{ bg: "#2D333E" }}
            >
              Next
            </Button>
          </Flex>
        )}
      </Box>
    </Box>
  );
}
