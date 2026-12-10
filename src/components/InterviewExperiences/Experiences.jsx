/* eslint-disable */
import React, { useEffect, useState } from "react";
import { GetNextExperiences, SearchExp } from "../../api/experiences";
import useLoading from "../../hooks/useLoading";
import Loader from "../Loader";
import IECard from "./IECard";
import SearchExperiences from "./SearchExperiences";
import { FaBriefcase } from "react-icons/fa";

const Experiences = () => {
  const [InterviewExperiences, setInterviewExperiences] = useState();
  const { loading, setLoading } = useLoading();

  const [search, setSearch] = useState("");
  const [Company, setCompany] = useState(null);
  const [InterviewType, setInterviewType] = useState(null);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [loadError, setLoadError] = useState("");

  const FilterHandler = () => {
    setLoading(true);
    setLoadError("");
    SearchExp(Company, InterviewType, search)
      .then((response) => {
        setInterviewExperiences(response);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load interview experiences:", err);
        setInterviewExperiences(undefined);
        setLoadError("Unable to load interview experiences. Please try again.");
        setLoading(false);
      });
  };

  useEffect(() => {
    FilterHandler();
  }, [Company, InterviewType]);

  const NextExperiences = async (url) => {
    try {
      const results = await GetNextExperiences(url);
      setInterviewExperiences(results);
      setLoadError("");
    } catch (err) {
      console.error("Failed to load the next page of interview experiences:", err);
      setLoadError("Unable to load interview experiences. Please try again.");
    }
  };

  const companies = [
    "Microsoft",
    "Adobe",
    "Wells Fargo",
    "BNY",
    "Texas Instruments",
    "Oracle",
    "JP Morgan",
  ];

  const handleCompanyClick = (company) => {
    setSelectedCompany(company);
    setCompany(company);
    if (company === null) {
      setSearch("");
    }
  };

  return loading ? (
    <Loader />
  ) : (
    <div className="w-full min-h-[92vh] pt-24 pb-20 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-6 items-start">
        {/* Main Feed */}
        <div className="w-full lg:flex-1 min-w-0">
          {/* Header */}
          <div className="glass-panel rounded-3xl p-6 sm:p-8 mb-6">
            <div className="flex items-center gap-3.5 mb-3">
              <div className="p-3 rounded-2xl bg-[#58CDFF]/15 border border-[#58CDFF]/30 text-[#58CDFF]">
                <FaBriefcase size={22} />
              </div>
              <div>
                <h1 className="gradient-heading font-head font-extrabold text-3xl sm:text-4xl">
                  Interview Experiences
                </h1>
                <p className="text-slate-400 font-sub italic text-sm mt-1">
                  Nothing ever becomes real&apos;til it is experienced — John Keats
                </p>
              </div>
            </div>

            <SearchExperiences
              search={search}
              setInterviewExperiences={setInterviewExperiences}
              setSearch={setSearch}
              setCompany={setCompany}
              setInterviewType={setInterviewType}
              FilterHandler={FilterHandler}
              Company={Company}
              InterviewType={InterviewType}
            />
          </div>

          {/* Cards List */}
          <div className="space-y-4">
            {loadError ? (
              <div
                role="alert"
                className="glass-panel rounded-2xl p-10 text-center text-red-300"
              >
                {loadError}
              </div>
            ) : InterviewExperiences?.results?.length > 0 ? (
              InterviewExperiences.results.map((interview, id) => (
                <IECard key={interview.id ?? id} interview={interview} />
              ))
            ) : (
              <div className="glass-panel rounded-2xl p-10 text-center text-slate-400">
                No interview experiences matched your search.
              </div>
            )}
          </div>

          {/* Pagination */}
          {(InterviewExperiences?.previous || InterviewExperiences?.next) && (
            <div className="flex justify-center items-center gap-4 mt-8">
              {InterviewExperiences?.previous && (
                <button
                  className="glass-btn-outline px-6 py-2.5 rounded-xl text-sm"
                  onClick={() => NextExperiences(InterviewExperiences.previous)}
                >
                  Previous
                </button>
              )}
              {InterviewExperiences?.next && (
                <button
                  className="glass-btn-primary px-6 py-2.5 rounded-xl text-sm"
                  onClick={() => NextExperiences(InterviewExperiences.next)}
                >
                  Next
                </button>
              )}
            </div>
          )}
        </div>

        {/* Desktop Sidebar: Companies */}
        <aside className="hidden 900px:block w-full lg:w-80 shrink-0 sticky top-24">
          <div className="glass-panel rounded-3xl p-6">
            <h2 className="text-white font-head font-bold text-base mb-1">
              Filter by Company
            </h2>
            <p className="text-xs text-slate-400 mb-4">
              Quickly explore experiences from top recruiters
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                  selectedCompany === null
                    ? "glass-btn-primary"
                    : "glass-pill text-slate-300 hover:text-white hover:border-[#58CDFF]/40"
                }`}
                onClick={() => handleCompanyClick(null)}
              >
                All
              </button>
              {companies.map((company, idx) => (
                <button
                  type="button"
                  key={idx}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    selectedCompany === company
                      ? "glass-btn-primary"
                      : "glass-pill text-slate-300 hover:text-white hover:border-[#58CDFF]/40"
                  }`}
                  onClick={() => handleCompanyClick(company)}
                >
                  {company}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Experiences;
