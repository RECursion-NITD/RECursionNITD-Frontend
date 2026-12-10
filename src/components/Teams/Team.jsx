// import { useEffect, useState, useRef } from "react";
// import { getTeam, getAlumni } from "../../api/team";
// import useLoading from "../../hooks/useLoading";
// import Loader from "../Loader";
// import AlumniCard from "./AlumniCard";
// import TeamMember from "./MemberCard";
// import { getCurrentSessionBatch } from "../../utils/batch";
// import teamHeaderFallback from "../../assets/images/team.jpeg";
// import {
//   Box,
//   Center,
//   Heading,
//   SimpleGrid,
//   Text,
//   Grid,
//   Flex,
//   Image,
//   Menu,
//   MenuButton,
//   MenuList,
//   MenuItem,
//   Button,
//   useMediaQuery,
// } from "@chakra-ui/react";
// import {
//   ArrowLeftIcon,
//   ArrowRightIcon,
//   ChevronDownIcon,
// } from "@chakra-ui/icons";

// const Team = () => {
//   const { loading, setLoading } = useLoading();
//   const scrollContainerRef = useRef(null);
//   const [isMobile] = useMediaQuery("(max-width: 768px)");

//   const scroll = (direction) => {
//     const scrollDistance = 530;
//     if (scrollContainerRef.current) {
//       const scrollLeft = scrollContainerRef.current.scrollLeft;
//       scrollContainerRef.current.scrollTo({
//         left: direction === "left" ? scrollLeft - scrollDistance : scrollLeft + scrollDistance,
//         behavior: "smooth",
//       });
//     }
//   };

//   const currentSessionBatch = getCurrentSessionBatch();
//   const [alumni, setAlumni] = useState(null);
//   const [alumniYear, setAlumniYear] = useState(currentSessionBatch - 1);
//   const [team, setTeam] = useState(null);

//   const yearSet = [];
//   for (let year = currentSessionBatch - 1; year >= 2016; year--) {
//     yearSet.push(year);
//   }

//   useEffect(() => {
//     setLoading(true);
//     getAlumni(alumniYear)
//       .then((data) => {
//         setAlumni(data);
//         setLoading(false);
//       })
//       .catch((err) => {
//         console.error(err);
//         setLoading(false);
//       });
//   }, [alumniYear]);

//   useEffect(() => {
//     setLoading(true);
//     getTeam()
//       .then((data) => {
//         setTeam(data);
//         setLoading(false);
//       })
//       .catch((err) => {
//         console.error(err);
//         setLoading(false);
//       });
//   }, []);

//   return (
//     <Box w="100%" minH="92vh" pb={20} overflowX="hidden">
//       {loading && <Loader />}

//       {/* TEAM HEADER */}
//       <Box w="100%" mt="8vh" px={{ base: 4, md: 8 }} pt={6}>
//         <Box maxW="7xl" mx="auto">
//           <Box
//             w="100%"
//             h={{ base: "260px", md: "360px", lg: "420px" }}
//             position="relative"
//             borderRadius="28px"
//             overflow="hidden"
//             className="glass-panel"
//             sx={{ "@media (max-width: 800px)": { display: "none" } }}
//           >
//             <Image
//               src={`${process.env.REACT_APP_BACKEND_URL}/media/images/teamheader.jpeg`}
//               fallbackSrc={teamHeaderFallback}
//               alt="Team Header"
//               w="100%"
//               h="100%"
//               objectFit="cover"
//             />
//             <Box
//               position="absolute"
//               inset="0"
//               bg="rgba(6, 9, 19, 0.58)"
//               backdropFilter="blur(3px)"
//               display="flex"
//               alignItems="center"
//               justifyContent="center"
//             >
//               <Box className="glass-panel" px={10} py={6} borderRadius="24px" textAlign="center">
//                 <Text
//                   fontSize="xs"
//                   fontWeight="bold"
//                   letterSpacing="0.25em"
//                   color="#58CDFF"
//                   textTransform="uppercase"
//                   mb={2}
//                 >
//                   The People Behind RECursion
//                 </Text>
//                 <Heading
//                   className="gradient-heading"
//                   fontSize={{ base: "4xl", md: "5xl", lg: "6xl" }}
//                   fontWeight="extrabold"
//                   textTransform="uppercase"
//                   fontFamily="Montserrat"
//                   letterSpacing="wide"
//                 >
//                   Meet Our Team
//                 </Heading>
//               </Box>
//             </Box>
//           </Box>

//           <Box
//             className="glass-panel"
//             borderRadius="24px"
//             p={6}
//             textAlign="center"
//             display="none"
//             sx={{ "@media (max-width: 800px)": { display: "block" } }}
//           >
//             <Text
//               fontSize="xs"
//               fontWeight="bold"
//               letterSpacing="0.2em"
//               color="#58CDFF"
//               textTransform="uppercase"
//               mb={1}
//             >
//               The People Behind RECursion
//             </Text>
//             <Heading className="gradient-heading" fontSize="3xl" fontFamily="Montserrat">
//               Meet Our Team
//             </Heading>
//           </Box>

//           {team &&
//             Object.keys(team)
//               .filter((year) => team[year]?.length > 0 && parseInt(year) >= currentSessionBatch)
//               .sort((a, b) => a - b)
//               .map((year, i) => (
//                 <Box key={i} mt={14}>
//                   <Center mb={8} display="flex" flexDir="row" gap={4}>
//                     <Box flex="1" h="1px" bg="rgba(255,255,255,0.12)" />
//                     <Box
//                       px={5}
//                       py={1.5}
//                       borderRadius="full"
//                       border="1px solid rgba(88, 205, 255, 0.25)"
//                       bg="rgba(88, 205, 255, 0.08)"
//                     >
//                       <Heading
//                         className="gradient-heading"
//                         width="max-content"
//                         fontSize={{ base: "xl", md: "2xl" }}
//                         fontFamily="Montserrat"
//                       >
//                         Batch of {year}
//                       </Heading>
//                     </Box>
//                     <Box flex="1" h="1px" bg="rgba(255,255,255,0.12)" />
//                   </Center>

//                   <SimpleGrid columns={[1, 2, 3, 4]} spacing={6}>
//                     {team[year]?.length > 0 &&
//                       team[year].map((member, id) => (
//                         <TeamMember key={id} member={member} />
//                       ))}
//                   </SimpleGrid>
//                 </Box>
//               ))}
//         </Box>
//       </Box>

//       {/* ALUMNI SECTION */}
//       <Box mt={20} px={{ base: 4, md: 8 }}>
//         <Box maxW="7xl" mx="auto">
//           <Center mb={6} flexDir="column">
//             <Text
//               fontSize="xs"
//               fontWeight="bold"
//               letterSpacing="0.25em"
//               color="#58CDFF"
//               textTransform="uppercase"
//               mb={1}
//             >
//               Our Legacy
//             </Text>
//             <Heading
//               as="h2"
//               className="gradient-heading"
//               fontSize={{ base: "2xl", md: "3xl" }}
//               fontFamily="Montserrat"
//             >
//               Meet Our Alumni
//             </Heading>
//           </Center>

//           {!isMobile && (
//             <Flex
//               width="100%"
//               borderRadius="20px"
//               className="glass-panel"
//               alignItems="center"
//               px={4}
//               py={2}
//             >
//               <Box
//                 w="40px"
//                 h="40px"
//                 borderRadius="50%"
//                 className="glass-card"
//                 display="flex"
//                 alignItems="center"
//                 justifyContent="center"
//                 cursor="pointer"
//                 shrink={0}
//                 onClick={() => scroll("left")}
//                 _hover={{
//                   borderColor: "#58CDFF",
//                   color: "#58CDFF",
//                 }}
//               >
//                 <ArrowLeftIcon color="#58CDFF" boxSize={3} />
//               </Box>

//               <Box
//                 flex="1"
//                 mx={3}
//                 overflowX="scroll"
//                 whiteSpace="nowrap"
//                 py={2}
//                 ref={scrollContainerRef}
//                 sx={{
//                   "&::-webkit-scrollbar": {
//                     display: "none",
//                   },
//                 }}
//               >
//                 <Flex gap={3}>
//                   {yearSet.map((year) => {
//                     const isSelected = year === alumniYear;
//                     return (
//                       <Box
//                         flex="0 0 auto"
//                         key={year}
//                         px={5}
//                         py={2}
//                         borderRadius="xl"
//                         cursor="pointer"
//                         transition="all 0.2s"
//                         bg={isSelected ? "rgba(88, 205, 255, 0.18)" : "transparent"}
//                         border={
//                           isSelected
//                             ? "1px solid rgba(88, 205, 255, 0.45)"
//                             : "1px solid transparent"
//                         }
//                         _hover={{
//                           bg: "rgba(88, 205, 255, 0.12)",
//                         }}
//                         onClick={() => {
//                           if (alumniYear === year) return;
//                           setAlumni(null);
//                           setAlumniYear(year);
//                         }}
//                       >
//                         <Text
//                           color={isSelected ? "#58CDFF" : "gray.300"}
//                           fontSize="md"
//                           fontWeight="bold"
//                         >
//                           Batch of {year}
//                         </Text>
//                       </Box>
//                     );
//                   })}
//                 </Flex>
//               </Box>

//               <Box
//                 w="40px"
//                 h="40px"
//                 borderRadius="50%"
//                 className="glass-card"
//                 display="flex"
//                 alignItems="center"
//                 justifyContent="center"
//                 cursor="pointer"
//                 shrink={0}
//                 onClick={() => scroll("right")}
//                 _hover={{
//                   borderColor: "#58CDFF",
//                   color: "#58CDFF",
//                 }}
//               >
//                 <ArrowRightIcon color="#58CDFF" boxSize={3} />
//               </Box>
//             </Flex>
//           )}

//           {isMobile && (
//             <Center>
//               <Menu>
//                 <MenuButton
//                   w="100%"
//                   maxW="320px"
//                   as={Button}
//                   rightIcon={<ChevronDownIcon />}
//                   className="glass-input"
//                   borderRadius="xl"
//                 >
//                   {alumniYear === null ? "Select Batch Year" : `Batch of ${alumniYear}`}
//                 </MenuButton>
//                 <MenuList
//                   bg="#0b1021"
//                   borderColor="rgba(88, 205, 255, 0.25)"
//                   maxH="280px"
//                   overflowY="auto"
//                 >
//                   {yearSet.map((year) => (
//                     <MenuItem
//                       bg={year === alumniYear ? "rgba(88, 205, 255, 0.18)" : "transparent"}
//                       color={year === alumniYear ? "#58CDFF" : "white"}
//                       _hover={{ bg: "rgba(88, 205, 255, 0.14)" }}
//                       onClick={() => {
//                         if (alumniYear === year) return;
//                         setAlumni(null);
//                         setAlumniYear(year);
//                       }}
//                       key={year}
//                     >
//                       Batch of {year}
//                     </MenuItem>
//                   ))}
//                 </MenuList>
//               </Menu>
//             </Center>
//           )}

//           <Box key={alumniYear} mt={8}>
//             <Heading
//               as="h3"
//               mb={6}
//               color="white"
//               fontSize={{ base: "lg", md: "xl" }}
//               textAlign="center"
//               fontFamily="Montserrat"
//             >
//               Batch of {alumniYear}
//             </Heading>

//             <Grid
//               templateColumns={{
//                 base: "repeat(1, 1fr)",
//                 md: "repeat(2, 1fr)",
//                 xl: "repeat(3, 1fr)",
//               }}
//               gap={5}
//             >
//               {alumni &&
//                 alumni?.map((alumnus, id) => (
//                   <AlumniCard key={id} alumni={alumnus} />
//                 ))}
//             </Grid>
//           </Box>
//         </Box>
//       </Box>
//     </Box>
//   );
// };

// export default Team;

import { useEffect, useState, useRef } from "react";
import { getTeam, getAlumni } from "../../api/team";
import useLoading from "../../hooks/useLoading";
import Loader from "../Loader";
import AlumniCard from "./AlumniCard";
import TeamMember from "./MemberCard";
import BatchConstellation from "./BatchConstellation";
import { getCurrentSessionBatch } from "../../utils/batch";
import teamHeaderFallback from "../../assets/images/team.jpeg";
import {
  Box,
  Center,
  Heading,
  SimpleGrid,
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
  Icon,
  Tooltip,
} from "@chakra-ui/react";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ChevronDownIcon,
} from "@chakra-ui/icons";
import { FaSitemap, FaUsers, FaUserCircle } from "react-icons/fa";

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
  const batchRefs = useRef({});
  const alumniSectionRef = useRef(null);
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

  const scrollToSection = (element) => {
    if (!element) return;
    const yOffset = -90;
    const y =
      element.getBoundingClientRect().top + window.pageYOffset + yOffset;
    window.scrollTo({ top: y, behavior: "smooth" });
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

  const [viewMode, setViewMode] = useState("constellation"); // "constellation" or "grid"

  // Flatten all team members for tree view
  const allMembers = team
    ? Object.values(team).flatMap((members) =>
        members.map((m, idx) => ({ ...m, id: `${m.name}-${idx}` }))
      )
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
            <Box
              position="relative"
              w="100%"
              h={{ base: "250px", sm: "340px", md: "440px", lg: "500px" }}
              overflow="hidden"
            >
              <Image
                src={`${process.env.REACT_APP_BACKEND_URL}/media/images/teamheader.jpeg`}
                fallbackSrc={teamHeaderFallback}
                alt="RECursion Team"
                w="100%"
                h="100%"
                objectFit="cover"
                objectPosition="center 22%"
              />

              {/* Subtle bottom-edge blend only — upper 80% of the photo stays completely untouched */}
              <Box
                position="absolute"
                left="0"
                right="0"
                bottom="0"
                h="32%"
                pointerEvents="none"
                bg="linear-gradient(to top, rgba(6, 9, 19, 0.96) 0%, rgba(6, 9, 19, 0.45) 55%, transparent 100%)"
              />
            </Box>

            {/* Architectural Editorial Title & Interactive Quick-Jump Bar */}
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

              {/* Interactive Batch Quick-Jump Pills */}
              <Flex
                wrap="wrap"
                gap={2.5}
                alignItems="center"
                justifyContent={{ base: "flex-start", lg: "flex-end" }}
              >
                
                {/* View Mode Toggle: Constellation vs Grid */}
                <Flex
                  p={1}
                  borderRadius="full"
                  bg="rgba(255, 255, 255, 0.04)"
                  border="1px solid rgba(88, 205, 255, 0.22)"
                  alignItems="center"
                  gap={1}
                >
                  <Tooltip label="Constellation View" hasArrow>
                    <Flex
                      as="button"
                      type="button"
                      align="center"
                      gap={1.5}
                      px={3}
                      py={1.5}
                      borderRadius="full"
                      fontSize="xs"
                      fontWeight="bold"
                      cursor="pointer"
                      transition="all 0.2s ease"
                      bg={
                        viewMode === "constellation"
                          ? "rgba(88, 205, 255, 0.22)"
                          : "transparent"
                      }
                      color={
                        viewMode === "constellation" ? "#58CDFF" : "gray.300"
                      }
                      onClick={() => setViewMode("constellation")}
                      _hover={{ color: "#58CDFF" }}
                    >
                      <Icon as={FaSitemap} boxSize={3.5} />
                      <Text>Network</Text>
                    </Flex>
                  </Tooltip>
                  <Tooltip label="Grid View" hasArrow>
                    <Flex
                      as="button"
                      type="button"
                      align="center"
                      gap={1.5}
                      px={3}
                      py={1.5}
                      borderRadius="full"
                      fontSize="xs"
                      fontWeight="bold"
                      cursor="pointer"
                      transition="all 0.2s ease"
                      bg={
                        viewMode === "grid"
                          ? "rgba(88, 205, 255, 0.22)"
                          : "transparent"
                      }
                      color={viewMode === "grid" ? "#58CDFF" : "gray.300"}
                      onClick={() => setViewMode("grid")}
                      _hover={{ color: "#58CDFF" }}
                    >
                      <Icon as={FaUsers} boxSize={3.5} />
                      <Text>Grid</Text>
                    </Flex>
                  </Tooltip>
                </Flex>
              </Flex>
            </Flex>
          </Box>

          

          {/* ACTIVE TEAM BATCHES - Constellation (default) or Grid View */}
          {activeBatches.map((year, i) => (
            <Box
              key={year}
              ref={(el) => (batchRefs.current[year] = el)}
              mt={16}
              animation={`revealUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) ${i * 100}ms both`}
            >
              

              {viewMode === "constellation" ? (
                <BatchConstellation year={year} members={team[year]} />
              ) : (
                <SimpleGrid columns={[1, 2, 3, 4]} spacing={6}>
                  {team[year].map((member, id) => (
                    <Box
                      key={id}
                      animation={`revealUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) ${Math.min(
                        id * 50,
                        500
                      )}ms both`}
                      transition="transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)"
                      _hover={{ transform: "translateY(-6px)" }}
                    >
                      <TeamMember member={member} />
                    </Box>
                  ))}
                </SimpleGrid>
              )}
            </Box>
          ))}
        </Box>
      </Box>

      {/* ALUMNI SECTION */}
      <Box ref={alumniSectionRef} mt={24} px={{ base: 4, md: 8 }}>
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
            <Center mb={6} gap={3}>
              <Heading
                as="h3"
                color="white"
                fontSize={{ base: "lg", md: "xl" }}
                textAlign="center"
                fontFamily="Montserrat"
              >
                Batch of {alumniYear}
              </Heading>
              {alumni?.length > 0 && (
                <Text
                  fontSize="xs"
                  fontWeight="bold"
                  color="#58CDFF"
                  bg="rgba(88, 205, 255, 0.12)"
                  border="1px solid rgba(88, 205, 255, 0.3)"
                  px={2.5}
                  py={0.5}
                  borderRadius="full"
                >
                  {alumni.length} Alumni
                </Text>
              )}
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