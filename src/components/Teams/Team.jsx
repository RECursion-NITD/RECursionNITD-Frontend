import { useEffect, useState, useRef } from "react";
import { getTeam, getAlumni } from "../../api/team";
import useLoading from "../../hooks/useLoading";
import Loader from "../Loader";
import AlumniCard from "./AlumniCard";
import MemberCard from "./MemberCard";
import "./member-grid.css";
import { getCurrentSessionBatch } from "../../utils/batch";
import teamHeaderFallback from "../../assets/images/team.jpeg";
import {
  Box,
  Center,
  Heading,
  Text,
  Grid,
  Flex,
  Image,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Button,
  useMediaQuery,
} from "@chakra-ui/react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ChevronDownIcon,
} from "@chakra-ui/icons";

const animationsSx = {
  "@keyframes revealUp": {
    "0%": { opacity: 0, transform: "translateY(18px)" },
    "100%": { opacity: 1, transform: "translateY(0)" },
  },
};

const Team = () => {
  const { loading, setLoading } = useLoading();
  const scrollContainerRef = useRef(null);
  const heroCardRef = useRef(null);
  const [isMobile] = useMediaQuery("(max-width: 768px)");

  const scroll = (direction) => {
    const scrollDistance = 530;
    if (scrollContainerRef.current) {
      const scrollLeft = scrollContainerRef.current.scrollLeft;
      scrollContainerRef.current.scrollTo({
        left:
          direction === "left"
            ? scrollLeft - scrollDistance
            : scrollLeft + scrollDistance,
        behavior: "smooth",
      });
    }
  };

  // Smooth 60fps cursor spotlight on the hero frame without re-rendering
  const handleHeroMouseMove = (e) => {
    if (!heroCardRef.current) return;
    const rect = heroCardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    heroCardRef.current.style.setProperty("--mx", `${x}px`);
    heroCardRef.current.style.setProperty("--my", `${y}px`);
  };

  const currentSessionBatch = getCurrentSessionBatch();
  const [alumni, setAlumni] = useState(null);
  const [alumniYear, setAlumniYear] = useState(currentSessionBatch - 1);
  const [team, setTeam] = useState(null);

  const yearSet = [];
  for (let year = currentSessionBatch - 1; year >= 2016; year--) {
    yearSet.push(year);
  }

  useEffect(() => {
    setLoading(true);
    getAlumni(alumniYear)
      .then((data) => {
        setAlumni(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [alumniYear]);

  useEffect(() => {
    setLoading(true);
    getTeam()
      .then((data) => {
        setTeam(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const activeBatches = team
    ? Object.keys(team)
        .filter(
          (year) =>
            team[year]?.length > 0 && parseInt(year) >= currentSessionBatch
        )
        .sort((a, b) => a - b)
    : [];

  return (
    <Box w="100%" minH="92vh" pb={24} overflowX="hidden" sx={animationsSx}>
      {loading && <Loader />}

      {/* EDITORIAL SHOWCASE HEADER — CRISP, UNBLURRED PHOTO + INTERACTIVE DOCK */}
      <Box w="100%" mt="8vh" px={{ base: 4, md: 8 }} pt={6}>
        <Box maxW="7xl" mx="auto">
          <Box
            ref={heroCardRef}
            onMouseMove={handleHeroMouseMove}
            position="relative"
            borderRadius="28px"
            overflow="hidden"
            className="glass-panel"
            border="1px solid rgba(255, 255, 255, 0.12)"
            boxShadow="0 24px 60px rgba(0, 0, 0, 0.45)"
            animation="revealUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) both"
            sx={{
              "--mx": "50%",
              "--my": "50%",
              "&::after": {
                content: "\"\"",
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                background:
                  "radial-gradient(520px circle at var(--mx) var(--my), rgba(88, 205, 255, 0.14), transparent 65%)",
                opacity: 0,
                transition: "opacity 0.3s ease",
              },
              "&:hover::after": {
                opacity: 1,
              },
            }}
          >
            {/* Sharp, Unblurred, Full-Visibility Photo Viewport */}
            <Box position="relative" w="100%" overflow="hidden">
              <Image
                src={`${process.env.REACT_APP_BACKEND_URL}/media/images/teamheader.jpeg`}
                fallbackSrc={teamHeaderFallback}
                alt="RECursion Team"
                w="100%"
                h="auto"
                display="block"
              />
            </Box>

            {/* Team title */}
            <Flex
              px={{ base: 5, md: 10 }}
              py={{ base: 5, md: 7 }}
              bg="rgba(6, 9, 19, 0.92)"
              borderTop="1px solid rgba(255, 255, 255, 0.08)"
              direction={{ base: "column", lg: "row" }}
              alignItems={{ base: "flex-start", lg: "flex-end" }}
              justifyContent="space-between"
              gap={6}
            >
              <Box>
                <Text
                  fontSize="xs"
                  fontWeight="bold"
                  letterSpacing="0.24em"
                  color="#58CDFF"
                  textTransform="uppercase"
                  mb={1.5}
                >
                  The People Behind RECursion
                </Text>
                <Heading
                  className="gradient-heading"
                  fontSize={{ base: "3xl", sm: "4xl", md: "5xl" }}
                  fontWeight="extrabold"
                  textTransform="uppercase"
                  fontFamily="Montserrat"
                  letterSpacing="wide"
                  lineHeight="1.08"
                >
                  Meet Our Team
                </Heading>
              </Box>
            </Flex>
          </Box>

          {activeBatches.map((year) => (
            <Box
              as="section"
              aria-labelledby={`batch-${year}`}
              key={year}
              mt={{ base: 10, md: 16 }}
            >
              <header className="member-batch">
                <h2 id={`batch-${year}`}>Batch of {year}</h2>
              </header>
              <ul className="member-grid">
                {team[year].map((member, index) => (
                  <MemberCard
                    key={member.id ?? index}
                    member={member}
                    index={index}
                  />
                ))}
              </ul>
            </Box>
          ))}
        </Box>
      </Box>

      {/* ALUMNI SECTION */}
      <Box mt={24} px={{ base: 4, md: 8 }}>
        <Box maxW="7xl" mx="auto">
          <Center mb={7} flexDir="column">
            <Text
              fontSize="xs"
              fontWeight="bold"
              letterSpacing="0.25em"
              color="#58CDFF"
              textTransform="uppercase"
              mb={1}
            >
              Our Legacy
            </Text>
            <Heading
              as="h2"
              className="gradient-heading"
              fontSize={{ base: "2xl", md: "4xl" }}
              fontFamily="Montserrat"
            >
              Meet Our Alumni
            </Heading>
          </Center>

          {!isMobile && (
            <Flex
              width="100%"
              borderRadius="20px"
              className="glass-panel"
              border="1px solid rgba(88, 205, 255, 0.2)"
              alignItems="center"
              px={4}
              py={2}
            >
              <Box
                w="40px"
                h="40px"
                borderRadius="50%"
                className="glass-card"
                display="flex"
                alignItems="center"
                justifyContent="center"
                cursor="pointer"
                shrink={0}
                transition="all 0.2s ease"
                onClick={() => scroll("left")}
                _hover={{
                  borderColor: "#58CDFF",
                  bg: "rgba(88, 205, 255, 0.14)",
                  transform: "scale(1.06)",
                }}
              >
                <ArrowLeftIcon color="#58CDFF" boxSize={3} />
              </Box>

              <Box
                flex="1"
                mx={3}
                overflowX="scroll"
                whiteSpace="nowrap"
                py={2}
                ref={scrollContainerRef}
                sx={{
                  "&::-webkit-scrollbar": {
                    display: "none",
                  },
                }}
              >
                <Flex gap={3}>
                  {yearSet.map((year) => {
                    const isSelected = year === alumniYear;
                    return (
                      <Box
                        flex="0 0 auto"
                        key={year}
                        px={5}
                        py={2}
                        borderRadius="xl"
                        cursor="pointer"
                        transition="all 0.22s ease"
                        bg={
                          isSelected
                            ? "rgba(88, 205, 255, 0.18)"
                            : "transparent"
                        }
                        border={
                          isSelected
                            ? "1px solid rgba(88, 205, 255, 0.45)"
                            : "1px solid transparent"
                        }
                        _hover={{
                          bg: "rgba(88, 205, 255, 0.12)",
                        }}
                        onClick={() => {
                          if (alumniYear === year) return;
                          setAlumni(null);
                          setAlumniYear(year);
                        }}
                      >
                        <Text
                          color={isSelected ? "#58CDFF" : "gray.300"}
                          fontSize="md"
                          fontWeight="bold"
                        >
                          Batch of {year}
                        </Text>
                      </Box>
                    );
                  })}
                </Flex>
              </Box>

              <Box
                w="40px"
                h="40px"
                borderRadius="50%"
                className="glass-card"
                display="flex"
                alignItems="center"
                justifyContent="center"
                cursor="pointer"
                shrink={0}
                transition="all 0.2s ease"
                onClick={() => scroll("right")}
                _hover={{
                  borderColor: "#58CDFF",
                  bg: "rgba(88, 205, 255, 0.14)",
                  transform: "scale(1.06)",
                }}
              >
                <ArrowRightIcon color="#58CDFF" boxSize={3} />
              </Box>
            </Flex>
          )}

          {isMobile && (
            <Center>
              <Menu>
                <MenuButton
                  w="100%"
                  maxW="320px"
                  as={Button}
                  rightIcon={<ChevronDownIcon />}
                  className="glass-input"
                  borderRadius="xl"
                >
                  {alumniYear === null
                    ? "Select Batch Year"
                    : `Batch of ${alumniYear}`}
                </MenuButton>
                <MenuList
                  bg="#0b1021"
                  borderColor="rgba(88, 205, 255, 0.25)"
                  maxH="280px"
                  overflowY="auto"
                >
                  {yearSet.map((year) => (
                    <MenuItem
                      bg={
                        year === alumniYear
                          ? "rgba(88, 205, 255, 0.18)"
                          : "transparent"
                      }
                      color={year === alumniYear ? "#58CDFF" : "white"}
                      _hover={{ bg: "rgba(88, 205, 255, 0.14)" }}
                      onClick={() => {
                        if (alumniYear === year) return;
                        setAlumni(null);
                        setAlumniYear(year);
                      }}
                      key={year}
                    >
                      Batch of {year}
                    </MenuItem>
                  ))}
                </MenuList>
              </Menu>
            </Center>
          )}

          <Box
            key={alumniYear}
            mt={8}
            animation="revealUp 0.45s cubic-bezier(0.22, 1, 0.36, 1) both"
          >
            <Center mb={6}>
              <Heading
                as="h3"
                color="white"
                fontSize={{ base: "lg", md: "xl" }}
                textAlign="center"
                fontFamily="Montserrat"
              >
                Batch of {alumniYear}
              </Heading>
            </Center>

            <Grid
              templateColumns={{
                base: "repeat(1, 1fr)",
                md: "repeat(2, 1fr)",
                xl: "repeat(3, 1fr)",
              }}
              gap={5}
            >
              {alumni &&
                alumni.map((alumnus, id) => (
                  <Box
                    key={id}
                    h="100%"
                    animation={`revealUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) ${Math.min(
                      id * 50,
                      500
                    )}ms both`}
                    transition="transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)"
                    _hover={{ transform: "translateY(-6px)" }}
                  >
                    <AlumniCard alumni={alumnus} />
                  </Box>
                ))}
            </Grid>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default Team;
