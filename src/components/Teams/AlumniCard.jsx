import {
  Heading,
  Image,
  Link,
  Text,
  Box,
  Flex,
} from "@chakra-ui/react";
import { FaLinkedin } from "react-icons/fa";

const AlumniCard = ({ alumni }) => (
  <Flex
    className="glass-card glass-card-hover"
    borderRadius="20px"
    overflow="hidden"
    direction={{ base: "column", sm: "row" }}
    w="100%"
    h={{ base: "340px", sm: "156px" }}
    align="stretch"
  >
    <Box w={{ base: "100%", sm: "136px" }} h={{ base: "200px", sm: "100%" }} shrink={0}>
      <Image
        objectFit="cover"
        objectPosition="center top"
        src={alumni.image}
        alt={alumni.name}
        w="100%"
        h="100%"
      />
    </Box>

    <Flex
      direction="column"
      justify="space-between"
      p={4}
      flex="1"
      minW={0}
    >
      <Box>
        <Heading color="white" size="md" fontFamily="Montserrat" noOfLines={1}>
          {alumni.name}
        </Heading>
        <Text color="gray.300" fontSize="sm" mt={1} noOfLines={2}>
          B.Tech. in {alumni.branch}
        </Text>
      </Box>

      {alumni.url_LinkedIn && (
        <Link
          href={alumni.url_LinkedIn}
          target="_blank"
          rel="noopener noreferrer"
          color="#58CDFF"
          fontSize="xs"
          fontWeight="semibold"
          mt={3}
          display="inline-flex"
          alignItems="center"
          gap={1.5}
          w="fit-content"
          _hover={{ textDecoration: "underline", color: "white" }}
        >
          <FaLinkedin size={14} />
          <span>LinkedIn Profile</span>
        </Link>
      )}
    </Flex>
  </Flex>
);

export default AlumniCard;
