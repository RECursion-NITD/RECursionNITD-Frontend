import {
  Box,
  Heading,
  Image,
  Link,
  Icon,
  List,
  ListItem,
  Text,
} from "@chakra-ui/react";
import { FaFacebook, FaLinkedin, FaPhoneSquare } from "react-icons/fa";

const TeamMember = ({ member }) => (
  <Box className="our-team glass-card glass-card-hover rounded-2xl p-6 flex flex-col items-center">
    <Box className="pic" border="2px solid rgba(88, 205, 255, 0.45)">
      <Image src={member.image} alt={member.name} borderRadius="100%" />

      <List className="social-links">
        {member.url_Facebook && (
          <ListItem>
            <Link href={member.url_Facebook} target="_blank" rel="noopener noreferrer">
              <Icon as={FaFacebook} />
            </Link>
          </ListItem>
        )}

        {member.url_LinkedIn && (
          <ListItem>
            <Link href={member.url_LinkedIn} target="_blank" rel="noopener noreferrer">
              <Icon as={FaLinkedin} />
            </Link>
          </ListItem>
        )}

        {member.mobile && (
          <ListItem>
            <Link href={`tel:${member.mobile}`}>
              <Icon as={FaPhoneSquare} />
            </Link>
          </ListItem>
        )}
      </List>
    </Box>

    <Heading
      as="h3"
      fontSize="lg"
      fontWeight="bold"
      color="white"
      mt={4}
      mb={1.5}
      fontFamily="Montserrat"
    >
      {member.name}
    </Heading>
    <Text
      fontSize="xs"
      fontWeight="semibold"
      px={3}
      py={1}
      borderRadius="full"
      bg="rgba(88, 205, 255, 0.12)"
      color="#58CDFF"
      border="1px solid rgba(88, 205, 255, 0.28)"
    >
      {member.designation}
    </Text>
  </Box>
);

export default TeamMember;
