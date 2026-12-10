/* eslint-disable */
import React, { useState, useEffect } from "react";
import {
  FormControl,
  FormLabel,
  Input,
  Heading,
  Select,
  Textarea,
  Button,
  NumberInput,
  NumberInputField,
  NumberInputStepper,
  NumberIncrementStepper,
  NumberDecrementStepper,
  Box,
  Flex,
} from "@chakra-ui/react";
import { createExperience, updateExperience } from "../../api/experiences";
import remarkGfm from "remark-gfm";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import { useNavigate, useLocation } from "react-router-dom";
import { FaPenNib } from "react-icons/fa";

const PostExperience = () => {
  const [experienceData, setExperienceData] = useState({
    companyName: "",
    year: 2023,
    jobProfile: "",
    roleType: "",
    rounds: 1,
    details: "",
  });

  const navigate = useNavigate();
  const location = useLocation();
  const [isEdit, setIsEdit] = useState(false);
  const [experienceId, setExperienceId] = useState(null);

  useEffect(() => {
    if (location.state && location.state.experience) {
      const { experience, isEdit } = location.state;
      if (isEdit) {
        setIsEdit(true);
        setExperienceId(experience.id);
        setExperienceData({
          companyName: experience.company,
          year: experience.year,
          jobProfile: experience.job_Profile,
          roleType: experience.role_Type,
          rounds: experience.no_of_Rounds,
          details: experience.interview_Questions,
        });
      }
    }
  }, [location.state]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setExperienceData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleYearChange = (value) => {
    setExperienceData((prev) => ({
      ...prev,
      year: Number(value),
    }));
  };

  const handleRoundChange = (value) => {
    setExperienceData((prev) => ({
      ...prev,
      rounds: Number(value),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const data = {
      company: experienceData.companyName,
      year: Number(experienceData.year),
      role_Type: experienceData.roleType,
      no_of_Rounds: Number(experienceData.rounds),
      job_Profile: experienceData.jobProfile,
      interview_Questions: experienceData.details,
    };

    if (isEdit) {
      await updateExperience(experienceId, data);
    } else {
      await createExperience(data);
    }

    navigate("/experience");
  };

  return (
    <div className="min-h-[92vh] mt-[8vh] w-full flex items-center justify-center px-4 py-12">
      <form
        onSubmit={handleSubmit}
        className="glass-panel rounded-3xl p-6 sm:p-10 w-full max-w-4xl text-white"
      >
        <Flex align="center" gap={3} mb={6}>
          <Box
            p={3}
            rounded="xl"
            bg="rgba(88, 205, 255, 0.14)"
            border="1px solid rgba(88, 205, 255, 0.3)"
            color="#58CDFF"
          >
            <FaPenNib size={20} />
          </Box>
          <Heading as="h1" size="lg" className="gradient-heading" fontFamily="Montserrat">
            {isEdit ? "Update Interview Experience" : "Share Interview Experience"}
          </Heading>
        </Flex>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormControl>
            <FormLabel fontSize="sm" color="gray.300" htmlFor="companyName">
              Company
            </FormLabel>
            <Input
              type="text"
              id="companyName"
              name="companyName"
              placeholder="Enter Company Name"
              value={experienceData.companyName}
              onChange={handleInputChange}
              className="glass-input"
              borderRadius="xl"
            />
          </FormControl>

          <FormControl>
            <FormLabel fontSize="sm" color="gray.300" htmlFor="year">
              Year
            </FormLabel>
            <NumberInput
              value={experienceData.year}
              onChange={handleYearChange}
              min={2010}
              max={2035}
            >
              <NumberInputField className="glass-input" borderRadius="xl" />
              <NumberInputStepper>
                <NumberIncrementStepper color="white" />
                <NumberDecrementStepper color="white" />
              </NumberInputStepper>
            </NumberInput>
          </FormControl>

          <FormControl>
            <FormLabel fontSize="sm" color="gray.300" htmlFor="jobProfile">
              Job Profile
            </FormLabel>
            <Input
              type="text"
              id="jobProfile"
              name="jobProfile"
              placeholder="e.g. Software Development Engineer"
              value={experienceData.jobProfile}
              onChange={handleInputChange}
              className="glass-input"
              borderRadius="xl"
            />
          </FormControl>

          <FormControl>
            <FormLabel fontSize="sm" color="gray.300" htmlFor="roleType">
              Role Type
            </FormLabel>
            <Select
              id="roleType"
              name="roleType"
              onChange={handleInputChange}
              value={experienceData.roleType}
              placeholder="Select role"
              className="glass-input"
              borderRadius="xl"
            >
              <option value="Internship" style={{ background: "#0B1120", color: "white" }}>
                Internship
              </option>
              <option value="Full Time" style={{ background: "#0B1120", color: "white" }}>
                Full Time
              </option>
            </Select>
          </FormControl>

          <FormControl className="md:col-span-2">
            <FormLabel fontSize="sm" color="gray.300" htmlFor="rounds">
              Number of Rounds
            </FormLabel>
            <NumberInput
              value={experienceData.rounds}
              onChange={handleRoundChange}
              min={1}
              max={20}
              maxW={{ md: "220px" }}
            >
              <NumberInputField className="glass-input" borderRadius="xl" />
              <NumberInputStepper>
                <NumberIncrementStepper color="white" />
                <NumberDecrementStepper color="white" />
              </NumberInputStepper>
            </NumberInput>
          </FormControl>

          <FormControl className="md:col-span-2">
            <FormLabel fontSize="sm" color="gray.300" htmlFor="details">
              Experience Details (Markdown Supported)
            </FormLabel>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Textarea
                id="details"
                name="details"
                placeholder="Describe online tests, technical rounds, HR questions, and tips..."
                value={experienceData.details}
                onChange={handleInputChange}
                h="220px"
                className="glass-input"
                borderRadius="xl"
              />
              <div className="glass-card rounded-xl h-[220px] flex flex-col overflow-hidden">
                <div className="px-4 py-2 border-b border-white/10 text-xs font-bold uppercase tracking-wider text-[#58CDFF]">
                  Preview
                </div>
                <div className="p-3 overflow-y-auto flex-1 text-left markdown-style text-sm">
                  <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                    {experienceData.details || "*Markdown preview will appear here...*"}
                  </ReactMarkdown>
                </div>
              </div>
            </div>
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
            {isEdit ? "Update" : "Submit Experience"}
          </Button>
        </Flex>
      </form>
    </div>
  );
};

export default PostExperience;
