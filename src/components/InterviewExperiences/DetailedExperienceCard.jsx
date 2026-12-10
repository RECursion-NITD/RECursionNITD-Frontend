/* eslint-disable */
import React, { useState } from "react";
import remarkGfm from "remark-gfm";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import {
  Button,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Textarea,
  useToast,
} from "@chakra-ui/react";
import useAuth from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { approveExperience, rejectExperience } from "../../api/experiences";
import { getApiError } from "../../utils/getApiError";

const DetailedExperienceCard = ({ experience }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [rejectionReason, setRejectionReason] = useState("");
  const toast = useToast();

  const handleApprove = async () => {
    try {
      await approveExperience(experience.id);
      toast({
        title: "Experience Approved",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      window.location.reload();
    } catch (error) {
      toast({
        title: "Error approving experience",
        description: error.message,
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const handleReject = async () => {
    try {
      await rejectExperience(experience.id, rejectionReason);
      toast({
        title: "Changes Requested",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      onClose();
      window.location.reload();
    } catch (error) {
      toast({
        title: "Error requesting changes",
        description: getApiError(error),
        status: "error",
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const getDate = (created_at) => {
    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    const date = new Date(created_at);
    return `${date.getDate()} ${monthNames[date.getMonth()]}, ${date.getFullYear()}`;
  };

  return (
    <div className="glass-panel rounded-3xl p-6 sm:p-8 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h1 className="gradient-heading font-head font-extrabold text-2xl sm:text-3xl">
          {experience?.company} Interview Experience
        </h1>
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold border ${
            experience?.verification_Status === "Approved"
              ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/35"
              : "bg-amber-500/15 text-amber-300 border-amber-500/35"
          }`}
        >
          {experience?.verification_Status === "Approved"
            ? "✔️ Verified"
            : "⏳ Admin Verification Pending"}
        </span>
      </div>

      {/* Metadata Card */}
      <div className="glass-card rounded-2xl p-5 mb-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
        <div>
          <span className="text-slate-400">Company: </span>
          <span className="font-semibold text-white">{experience?.company}</span>
        </div>
        <div>
          <span className="text-slate-400">No. of Rounds: </span>
          <span className="font-semibold text-white">{experience?.no_of_Rounds}</span>
        </div>
        <div>
          <span className="text-slate-400">Role: </span>
          <span className="font-semibold text-white">{experience?.job_Profile}</span>
        </div>
        <div>
          <span className="text-slate-400">Type: </span>
          <span className="font-semibold text-[#58CDFF]">{experience?.role_Type}</span>
        </div>
      </div>

      <p className="text-xs sm:text-sm text-slate-400 pb-4 mb-5 border-b border-white/10">
        Posted by{" "}
        <span className="text-white font-medium">{experience?.user?.username}</span> on{" "}
        {experience?.created_at ? getDate(experience.created_at) : ""}
      </p>

      <div className="markdown-style">
        <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
          {experience?.interview_Questions}
        </ReactMarkdown>
      </div>

      <div className="flex flex-wrap justify-end pt-6 mt-6 border-t border-white/10 gap-3">
        {user?.role != 3 && experience?.verification_Status !== "Approved" && (
          <>
            <Button colorScheme="green" borderRadius="xl" onClick={handleApprove}>
              Accept
            </Button>
            <Button colorScheme="red" variant="outline" borderRadius="xl" onClick={onOpen}>
              Reject
            </Button>
          </>
        )}
        {user?.username === experience?.user?.username && (
          <Button
            className="glass-btn-primary"
            bg="linear-gradient(135deg, #58CDFF 0%, #34AAFF 100%)"
            color="#04111D"
            fontWeight="bold"
            borderRadius="xl"
            px={6}
            _hover={{ filter: "brightness(1.08)" }}
            onClick={() =>
              navigate("/experience/add", {
                state: { experience: experience, isEdit: true },
              })
            }
          >
            Update Experience
          </Button>
        )}
      </div>

      <Modal isOpen={isOpen} onClose={onClose} isCentered>
        <ModalOverlay backdropFilter="blur(8px)" />
        <ModalContent>
          <ModalHeader>Request Changes / Reject</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Textarea
              placeholder="Enter reason for rejection/changes..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="glass-input"
              borderRadius="xl"
            />
          </ModalBody>
          <ModalFooter gap={2}>
            <Button variant="ghost" onClick={onClose} borderRadius="xl">
              Cancel
            </Button>
            <Button colorScheme="blue" onClick={handleReject} borderRadius="xl">
              Submit
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
};

export default DetailedExperienceCard;
