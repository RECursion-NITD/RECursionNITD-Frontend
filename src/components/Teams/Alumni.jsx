import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useLoading from "../../hooks/useLoading";
import Loader from "../Loader";
import { Box, Center, Heading, Text, Flex, Image } from "@chakra-ui/react";

const backendUrl = process.env.REACT_APP_BACKEND_URL || "";

const Alumni = () => {
  const { loading, setLoading } = useLoading();
  const [alumniData, setAlumniData] = useState({ alumni: [], yearSet: [] });

  useEffect(() => {
    setLoading(true);
    fetch(`${backendUrl}/team/api/alumni/`)
      .then((response) => response.json())
      .then((data) => {
        setAlumniData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching alumni data:", err);
        setLoading(false);
      });
  }, []);

  const AlumniCard = ({ alumnus }) => (
    <Box
      width="280px"
      className="glass-card glass-card-hover"
      borderRadius="22px"
      padding="28px"
      textAlign="center"
    >
      <Box
        position="relative"
        width="120px"
        height="120px"
        mx="auto"
        mb="18px"
        cursor="pointer"
        _hover={{
          ".overlay": { opacity: 1 },
          ".image": { transform: "scale(1.05)" },
        }}
      >
        <Image
          className="image"
          src={
            alumnus.image
              ? alumnus.image.startsWith("http")
                ? alumnus.image
                : `${backendUrl}${alumnus.image}`
              : "/default-avatar.png"
          }
          alt={alumnus.name}
          width="120px"
          height="120px"
          objectFit="cover"
          borderRadius="50%"
          border="2px solid #58CDFF"
          transition="transform 0.4s ease"
        />
        <Box
          className="overlay"
          position="absolute"
          inset="0"
          bg="rgba(6, 9, 19, 0.78)"
          backdropFilter="blur(6px)"
          borderRadius="50%"
          opacity={0}
          transition="opacity 0.3s ease"
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          <Flex gap={3}>
            {alumnus.linkedin && (
              <Box
                as="a"
                href={alumnus.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                bg="#0077B5"
                color="white"
                px="10px"
                py="6px"
                borderRadius="8px"
                fontSize="12px"
                fontWeight="bold"
              >
                in
              </Box>
            )}
            {alumnus.facebook && (
              <Box
                as="a"
                href={alumnus.facebook}
                target="_blank"
                rel="noopener noreferrer"
                bg="#1877F2"
                color="white"
                px="10px"
                py="6px"
                borderRadius="8px"
                fontSize="12px"
                fontWeight="bold"
              >
                fb
              </Box>
            )}
          </Flex>
        </Box>
      </Box>
      <Text fontSize="lg" fontWeight="bold" color="white" mb="6px" fontFamily="Montserrat">
        {alumnus.name}
      </Text>
      <Text fontSize="sm" color="#58CDFF" fontWeight="medium">
        B.Tech. in {alumnus.branch}
      </Text>
    </Box>
  );

  return (
    <Box minHeight="100vh" pt="108px" pb="60px" px={{ base: 4, md: 8 }}>
      {loading && <Loader />}

      <Center mb="48px">
        <Heading className="gradient-heading" fontSize={{ base: "3xl", md: "5xl" }} fontWeight="900" fontFamily="Montserrat">
          OUR ALUMNI
        </Heading>
      </Center>

      {alumniData.yearSet &&
        alumniData.yearSet.map((year) => {
          const yearAlumni = alumniData.alumni.filter(
            (alumnus) => alumnus.batch_year === year
          );
          return (
            <Box key={year} mb="56px" maxW="7xl" mx="auto">
              <Center mb="28px">
                <Heading
                  color="#58CDFF"
                  fontSize={{ base: "xl", md: "2xl" }}
                  letterSpacing="wider"
                  fontFamily="Montserrat"
                >
                  BATCH OF {year}
                </Heading>
              </Center>

              <Flex flexWrap="wrap" justifyContent="center" gap="24px">
                {yearAlumni.map((alumnus) => (
                  <AlumniCard key={alumnus.id} alumnus={alumnus} />
                ))}
              </Flex>
            </Box>
          );
        })}

      <Center mt="40px">
        <Link
          to="/team"
          className="glass-btn-outline px-6 py-3 rounded-xl text-sm"
        >
          ← BACK TO TEAM
        </Link>
      </Center>
    </Box>
  );
};

export default Alumni;
