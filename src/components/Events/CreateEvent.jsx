/* eslint-disable */
import React, { useState } from "react";
import {
  FormControl,
  FormLabel,
  Input,
  Heading,
  Select,
  Textarea,
  Button,
  Box,
  Flex,
} from "@chakra-ui/react";
import remarkGfm from "remark-gfm";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import { FaCalendarPlus } from "react-icons/fa";
import { createEvent } from "../../api/events";
import { toEventIso } from "./eventTime";

const CreateEvent = () => {
  const [eventData, setEventData] = useState({
    title: "",
    eventType: "",
    targetYear: "",
    eventLink: "",
    venue: "",
    startTime: "",
    endTime: "",
    image: null,
    description: "",
  });

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setEventData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (event) => {
    const imageFile = event.target.files[0];
    setEventData((prevData) => ({
      ...prevData,
      image: imageFile,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!eventData.title || !eventData.startTime || !eventData.endTime) {
      alert("Please fill in all mandatory fields: Title, Start Time, and End Time.");
      return;
    }

    const data = new FormData();
    data.append("title", eventData.title);

    try {
      const startIso = toEventIso(eventData.startTime);
      const endIso = toEventIso(eventData.endTime);
      data.append("start_time", startIso);
      data.append("end_time", endIso);
    } catch (error) {
      alert("Invalid date format.");
      return;
    }

    data.append("event_type", eventData.eventType || "Class");

    if (eventData.targetYear) {
      data.append("target_year", eventData.targetYear);
    }
    if (eventData.eventLink) {
      data.append("link", eventData.eventLink);
    }
    if (eventData.venue) {
      data.append("venue", eventData.venue);
    }
    if (eventData.description) {
      data.append("description", eventData.description);
    }
    if (eventData.image) {
      data.append("image", eventData.image);
    }

    try {
      await createEvent(data);
      alert("Event created successfully");
    } catch (error) {
      console.error("Failed to create event:", error);
      alert("Failed to create event. Please check inputs.");
    }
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
            <FaCalendarPlus size={22} />
          </Box>
          <Heading as="h1" size="lg" className="gradient-heading" fontFamily="Montserrat">
            Create Event
          </Heading>
        </Flex>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormControl className="md:col-span-2">
            <FormLabel fontSize="sm" color="gray.300" htmlFor="title">
              Title
            </FormLabel>
            <Input
              type="text"
              id="title"
              name="title"
              placeholder="Enter Event Title"
              value={eventData.title}
              onChange={handleInputChange}
              className="glass-input"
              borderRadius="xl"
            />
          </FormControl>

          <FormControl>
            <FormLabel fontSize="sm" color="gray.300" htmlFor="eventType">
              Event Type
            </FormLabel>
            <Select
              id="eventType"
              name="eventType"
              onChange={handleInputChange}
              value={eventData.eventType}
              placeholder="Select event type"
              className="glass-input"
              borderRadius="xl"
            >
              <option value="Class" style={{ background: "#0B1120", color: "white" }}>
                Class
              </option>
              <option value="Contest" style={{ background: "#0B1120", color: "white" }}>
                Contest
              </option>
              <option value="Event" style={{ background: "#0B1120", color: "white" }}>
                Event
              </option>
            </Select>
          </FormControl>

          <FormControl>
            <FormLabel fontSize="sm" color="gray.300" htmlFor="targetYear">
              Target Year
            </FormLabel>
            <Select
              id="targetYear"
              name="targetYear"
              onChange={handleInputChange}
              value={eventData.targetYear}
              placeholder="Select target audience"
              className="glass-input"
              borderRadius="xl"
            >
              <option value="First Year" style={{ background: "#0B1120", color: "white" }}>
                First Year
              </option>
              <option value="Second Year" style={{ background: "#0B1120", color: "white" }}>
                Second Year
              </option>
              <option value="First and Second Year" style={{ background: "#0B1120", color: "white" }}>
                First and Second Year
              </option>
              <option value="NIT Durgapur" style={{ background: "#0B1120", color: "white" }}>
                NIT Durgapur
              </option>
              <option value="Global Participants" style={{ background: "#0B1120", color: "white" }}>
                Global Participants
              </option>
            </Select>
          </FormControl>

          <FormControl>
            <FormLabel fontSize="sm" color="gray.300" htmlFor="eventLink">
              Link
            </FormLabel>
            <Input
              type="text"
              id="eventLink"
              name="eventLink"
              placeholder="Enter Event Link (Optional)"
              value={eventData.eventLink}
              onChange={handleInputChange}
              className="glass-input"
              borderRadius="xl"
            />
          </FormControl>

          <FormControl>
            <FormLabel fontSize="sm" color="gray.300" htmlFor="venue">
              Venue
            </FormLabel>
            <Input
              type="text"
              id="venue"
              name="venue"
              placeholder="Enter Online or Specific Venue Name"
              value={eventData.venue}
              onChange={handleInputChange}
              className="glass-input"
              borderRadius="xl"
            />
          </FormControl>

          <FormControl>
            <FormLabel fontSize="sm" color="gray.300" htmlFor="startTime">
              Start Time (IST)
            </FormLabel>
            <Input
              id="startTime"
              name="startTime"
              type="datetime-local"
              value={eventData.startTime}
              onChange={handleInputChange}
              className="glass-input"
              borderRadius="xl"
            />
          </FormControl>

          <FormControl>
            <FormLabel fontSize="sm" color="gray.300" htmlFor="endTime">
              End Time (IST)
            </FormLabel>
            <Input
              id="endTime"
              name="endTime"
              type="datetime-local"
              value={eventData.endTime}
              onChange={handleInputChange}
              className="glass-input"
              borderRadius="xl"
            />
          </FormControl>

          <FormControl className="md:col-span-2">
            <FormLabel fontSize="sm" color="gray.300" htmlFor="image">
              Poster Image
            </FormLabel>
            <Input
              id="image"
              name="image"
              type="file"
              onChange={handleImageChange}
              p={1}
              className="glass-input"
              borderRadius="xl"
            />
          </FormControl>

          <FormControl className="md:col-span-2">
            <FormLabel fontSize="sm" color="gray.300" htmlFor="description">
              Description (Markdown Supported)
            </FormLabel>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Textarea
                id="description"
                name="description"
                placeholder="Enter Description"
                value={eventData.description}
                onChange={handleInputChange}
                h="180px"
                className="glass-input"
                borderRadius="xl"
              />
              <div className="glass-card rounded-xl h-[180px] flex flex-col overflow-hidden">
                <div className="px-4 py-2 border-b border-white/10 text-xs font-bold uppercase tracking-wider text-[#58CDFF]">
                  Preview
                </div>
                <div className="p-3 overflow-y-auto flex-1 text-left markdown-style text-sm">
                  <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                    {eventData.description || "*Markdown preview will appear here...*"}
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
            Save Event
          </Button>
        </Flex>
      </form>
    </div>
  );
};

export default CreateEvent;
