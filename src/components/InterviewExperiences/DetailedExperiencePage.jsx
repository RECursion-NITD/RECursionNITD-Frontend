/* eslint-disable */
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { GetDetailExperience, GetExperiences } from "../../api/experiences";
import useLoading from "../../hooks/useLoading";
import Loader from "../Loader";
import IECardblack from "./IECardblack";
import DetailedExperienceCard from "./DetailedExperienceCard";
import useAuth from "../../hooks/useAuth";
import { FaArrowLeft } from "react-icons/fa";

const DetailedExperiencePage = () => {
  const { loading, setLoading } = useLoading();
  const { experienceId } = useParams();
  const [experience, setExperience] = useState();
  const [InterviewExperiences, setInterviewExperiences] = useState();
  const { user } = useAuth();

  useEffect(() => {
    setLoading(true);
    GetExperiences().then((results) => {
      setInterviewExperiences(results);
    });
    GetDetailExperience(experienceId)
      .then((res) => {
        setExperience(res);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [experienceId, user]);

  return loading ? (
    <Loader />
  ) : (
    <div className="w-full min-h-[92vh] pt-24 pb-20 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <Link
            to="/experience"
            className="glass-btn-outline inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm"
          >
            <FaArrowLeft size={12} />
            Back to Experiences
          </Link>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          <div className="w-full lg:flex-1 min-w-0">
            <DetailedExperienceCard experience={experience} />
          </div>

          <aside className="w-full lg:w-96 shrink-0 glass-panel rounded-3xl p-5 space-y-3">
            <h2 className="text-base font-bold font-head text-[#58CDFF] pb-2 border-b border-white/10">
              More Experiences
            </h2>
            {InterviewExperiences?.results?.slice(0, 6).map((interview, id) => {
              if (String(interview.id) !== String(experienceId)) {
                return <IECardblack key={interview.id ?? id} interview={interview} />;
              }
              return null;
            })}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default DetailedExperiencePage;
