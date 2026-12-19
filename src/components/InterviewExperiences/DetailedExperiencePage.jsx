/* eslint-disable */
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { GetDetailExperience, GetExperiences } from "../../api/experiences";
import useLoading from "../../hooks/useLoading";
import Loader from "../Loader";
import IECardblack from "./IECardblack";
import DetailedExperienceCard from "./DetailedExperienceCard";
import useAuth from "../../hooks/useAuth";
import "./experiences.css";
import "./experience-story.css";

const DetailedExperiencePage = () => {
  const { loading, setLoading } = useLoading();
  const { experienceId } = useParams();
  const [experience, setExperience] = useState();
  const [InterviewExperiences, setInterviewExperiences] = useState();
  const [loadError, setLoadError] = useState("");
  const { user } = useAuth();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");
    GetExperiences()
      .then((results) => {
        if (active) {
          setInterviewExperiences(results);
        }
      })
      .catch((error) => {
        console.error("Failed to load related interview experiences:", error);
      });
    GetDetailExperience(experienceId)
      .then((res) => {
        if (active) {
          setExperience(res);
          setLoading(false);
        }
      })
      .catch((error) => {
        console.error("Failed to load interview experience:", error);
        if (active) {
          setLoadError(
            "Unable to load this interview experience. It may have been removed or is not visible."
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [experienceId, user]);

  return loading ? (
    <Loader />
  ) : (
    <main className="experience-archive">
      <div className="archive-width story-layout">
        {loadError ? (
          <div className="archive-message" role="alert">
            <p>{loadError}</p>
            <Link to="/experience">Back to experiences</Link>
          </div>
        ) : (
          experience && (
            <>
              <DetailedExperienceCard experience={experience} />
              {InterviewExperiences?.results?.some(
                (item) => String(item.id) !== experienceId
              ) && (
                <aside className="story-related">
                  <h2>More experiences</h2>
                  {InterviewExperiences.results
                    .filter((item) => String(item.id) !== experienceId)
                    .slice(0, 6)
                    .map((item) => (
                      <IECardblack key={item.id} interview={item} />
                    ))}
                  <Link to="/experience" className="story-back">
                    Browse all experiences
                  </Link>
                </aside>
              )}
            </>
          )
        )}
      </div>
    </main>
  );
};

export default DetailedExperiencePage;
