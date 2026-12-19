/* eslint-disable */
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FormControl,
  FormLabel,
  Input,
  Heading,
  Button,
  useToast,
  Avatar,
  Flex,
  Box,
  Text,
} from "@chakra-ui/react";
import { FaExternalLinkAlt, FaUserEdit } from "react-icons/fa";
import { getProfile, editProfile } from "../../api/userInfo";
import { getApiError } from "../../utils/getApiError";

const EditProfile = () => {
  const [profileData, setProfileData] = useState({
    name: "",
    college: "",
    branch: "",
    codechef: "",
    codeforces: "",
    spoj: "",
    hackerrank: "",
    image: null,
  });
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getProfile();
        setProfileData({
          name: data.name || "",
          college: data.college || "",
          branch: data.dept || "",
          codechef: data.url_CodeChef || "",
          codeforces: data.url_Codeforces || "",
          spoj: data.url_SPOJ || "",
          hackerrank: data.url_HackerRank || "",
          image: data.image || "",
        });
      } catch (error) {
        console.error("Error fetching profile:", error);
      }
    };
    fetchProfile();
  }, []);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setProfileData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = async (event) => {
    const imageFile = event.target.files[0];
    if (!imageFile) return;

    try {
      const data = new FormData();
      data.append("image", imageFile);
      const response = await editProfile(data);

      if (response && response.image) {
        setProfileData((prevData) => ({
          ...prevData,
          image: response.image,
        }));

        toast({
          title: "Image Uploaded",
          description: "Your profile image has been updated successfully.",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      toast({
        title: "Upload Failed",
        description: getApiError(error),
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !profileData.name ||
      profileData.name.trim() === "" ||
      !profileData.college ||
      profileData.college.trim() === ""
    ) {
      toast({
        title: "Required Fields",
        description: "Please provide your Name and College.",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    try {
      const data = new FormData();
      data.append("name", profileData.name);
      data.append("college", profileData.college);
      data.append("dept", profileData.branch);
      data.append("url_CodeChef", profileData.codechef);
      data.append("url_Codeforces", profileData.codeforces);
      data.append("url_SPOJ", profileData.spoj);
      data.append("url_HackerRank", profileData.hackerrank);

      if (profileData.image instanceof File) {
        data.append("image", profileData.image);
      }

      await editProfile(data);

      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated.",
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      navigate("/");
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        title: "Update Failed",
        description: getApiError(error),
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  return (
    <div className="min-h-[92vh] mt-[8vh] w-full flex items-center justify-center px-4 py-12">
      <form
        onSubmit={handleSubmit}
        className="glass-panel rounded-3xl p-6 sm:p-10 w-full max-w-3xl text-white"
      >
        <Flex align="center" gap={3} mb={6}>
          <Box
            p={3}
            rounded="xl"
            bg="rgba(88, 205, 255, 0.14)"
            border="1px solid rgba(88, 205, 255, 0.3)"
            color="#58CDFF"
          >
            <FaUserEdit size={22} />
          </Box>
          <Box>
            <Heading as="h1" size="lg" className="gradient-heading" fontFamily="Montserrat">
              Edit Profile
            </Heading>
            <Text fontSize="sm" color="gray.400">
              Keep your academic details and competitive programming handles up to date.
            </Text>
          </Box>
        </Flex>

        {/* Avatar Bar */}
        <Flex
          direction={{ base: "column", sm: "row" }}
          align={{ base: "flex-start", sm: "center" }}
          justify="space-between"
          gap={4}
          p={4}
          mb={6}
          rounded="2xl"
          className="glass-card"
        >
          <Flex align="center" gap={4}>
            <Avatar
              size="lg"
              src={typeof profileData.image === "string" ? profileData.image : ""}
              name={profileData.name}
              border="2px solid #58CDFF"
            />
            <Box>
              <Text fontWeight="semibold" fontSize="sm" color="white">
                Profile Picture
              </Text>
              {profileData.image ? (
                <a
                  href={profileData.image}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-[#58CDFF] hover:underline mt-0.5"
                >
                  View current image <FaExternalLinkAlt size={10} />
                </a>
              ) : (
                <Text fontSize="xs" color="gray.400">
                  No profile photo uploaded yet
                </Text>
              )}
            </Box>
          </Flex>

          <Box w={{ base: "100%", sm: "auto" }}>
            <Input
              id="image"
              name="image"
              type="file"
              onChange={handleImageChange}
              size="sm"
              p={1}
              borderRadius="xl"
              className="glass-input"
              maxW={{ sm: "240px" }}
            />
          </Box>
        </Flex>

        {/* Form Fields Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormControl>
            <FormLabel fontSize="sm" color="gray.300" htmlFor="name">
              Name <span className="text-red-400">*</span>
            </FormLabel>
            <Input
              type="text"
              id="name"
              name="name"
              placeholder="Enter Name"
              value={profileData.name}
              onChange={handleInputChange}
              className="glass-input"
              borderRadius="xl"
            />
          </FormControl>

          <FormControl>
            <FormLabel fontSize="sm" color="gray.300" htmlFor="college">
              College <span className="text-red-400">*</span>
            </FormLabel>
            <Input
              type="text"
              id="college"
              name="college"
              placeholder="Name of College"
              value={profileData.college}
              onChange={handleInputChange}
              className="glass-input"
              borderRadius="xl"
            />
          </FormControl>

          <FormControl className="md:col-span-2">
            <FormLabel fontSize="sm" color="gray.300" htmlFor="branch">
              Department / Branch
            </FormLabel>
            <Input
              type="text"
              id="branch"
              name="branch"
              placeholder="e.g. Computer Science & Engineering"
              value={profileData.branch}
              onChange={handleInputChange}
              className="glass-input"
              borderRadius="xl"
            />
          </FormControl>

          <FormControl>
            <FormLabel fontSize="sm" color="gray.300" htmlFor="codeforces">
              Codeforces URL
            </FormLabel>
            <Input
              type="text"
              id="codeforces"
              name="codeforces"
              placeholder="https://codeforces.com/profile/..."
              value={profileData.codeforces}
              onChange={handleInputChange}
              className="glass-input"
              borderRadius="xl"
            />
          </FormControl>

          <FormControl>
            <FormLabel fontSize="sm" color="gray.300" htmlFor="codechef">
              CodeChef URL
            </FormLabel>
            <Input
              type="text"
              id="codechef"
              name="codechef"
              placeholder="https://www.codechef.com/users/..."
              value={profileData.codechef}
              onChange={handleInputChange}
              className="glass-input"
              borderRadius="xl"
            />
          </FormControl>

          <FormControl>
            <FormLabel fontSize="sm" color="gray.300" htmlFor="spoj">
              SPOJ URL
            </FormLabel>
            <Input
              type="text"
              id="spoj"
              name="spoj"
              placeholder="Your SPOJ URL"
              value={profileData.spoj}
              onChange={handleInputChange}
              className="glass-input"
              borderRadius="xl"
            />
          </FormControl>

          <FormControl>
            <FormLabel fontSize="sm" color="gray.300" htmlFor="hackerrank">
              HackerRank URL
            </FormLabel>
            <Input
              type="text"
              id="hackerrank"
              name="hackerrank"
              placeholder="Your HackerRank URL"
              value={profileData.hackerrank}
              onChange={handleInputChange}
              className="glass-input"
              borderRadius="xl"
            />
          </FormControl>
        </div>

        <Flex justify="flex-end" mt={8}>
          <Button
            type="submit"
            className="glass-btn-primary"
            bg="linear-gradient(135deg, #58CDFF 0%, #34AAFF 100%)"
            color="#04111D"
            px={8}
            py={5}
            borderRadius="xl"
            fontWeight="bold"
            _hover={{ filter: "brightness(1.08)" }}
          >
            Save Changes
          </Button>
        </Flex>
      </form>
    </div>
  );
};

export default EditProfile;
