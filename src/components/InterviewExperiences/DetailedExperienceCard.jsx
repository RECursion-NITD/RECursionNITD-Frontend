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
import { FiArrowLeft, FiCheckCircle } from "react-icons/fi";
import useAuth from "../../hooks/useAuth";
import { Link, useNavigate } from "react-router-dom";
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

  const posted = experience.created_at && new Date(experience.created_at);
  return (
    <article className="story-article">
      <header className="story-title">
        <Link className="story-back" to="/experience">
          <FiArrowLeft /> Interview experiences
        </Link>
        <h1>
          {experience.company}{" "}
          <em>{experience.job_Profile || "Interview experience"}</em>
        </h1>
        <div className="story-facts">
          {experience.role_Type && (
            <span
              className="archive-role"
              data-intern={experience.role_Type === "Internship"}
            >
              {experience.role_Type}
            </span>
          )}
          {experience.year && <span>{experience.year}</span>}
          {experience.no_of_Rounds > 0 && (
            <span>
              {experience.no_of_Rounds}{" "}
              {Number(experience.no_of_Rounds) === 1 ? "round" : "rounds"}
            </span>
          )}
        </div>
        <div className="story-byline">
          <span>
            By <strong>{experience.user?.username}</strong>
          </span>
          {posted && !Number.isNaN(posted.getTime()) && (
            <time dateTime={experience.created_at}>
              {posted.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </time>
          )}
          <span className="story-status">
            {experience.verification_Status === "Approved" ? (
              <>
                <FiCheckCircle /> Verified
              </>
            ) : (
              experience.verification_Status
            )}
          </span>
        </div>
      </header>
      <div className="story-copy markdown-style">
        <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
          {experience?.interview_Questions}
        </ReactMarkdown>
      </div>

      <div className="story-actions">
        {user &&
          user.role != 3 &&
          experience?.verification_Status !== "Approved" && (
            <>
              <Button colorScheme="green" onClick={handleApprove}>
                Accept
              </Button>
              <Button colorScheme="red" onClick={onOpen}>
                Reject
              </Button>
            </>
          )}
        {user && user.username === experience?.user?.username && (
          <Button
            className="archive-share"
            bg="var(--archive-blue)"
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
    </article>
  );
};

export default DetailedExperienceCard;
