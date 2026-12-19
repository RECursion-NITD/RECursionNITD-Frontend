/* eslint camelcase: ["error", { properties: "never" }] -- Form keys match the existing experience API. */
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { createExperience, updateExperience } from "../../api/experiences";
import { getApiError } from "../../utils/getApiError";
import "./experiences.css";
import "./experience-story.css";

const PostExperience = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const original = state?.isEdit ? state.experience : null;
  const [form, setForm] = useState(() => ({
    company: original?.company ?? "",
    year: original?.year ?? new Date().getFullYear(),
    job_Profile: original?.job_Profile ?? "",
    role_Type: original?.role_Type ?? "",
    no_of_Rounds: original?.no_of_Rounds ?? 1,
    interview_Questions: original?.interview_Questions ?? "",
  }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const field = (name) => ({
    name,
    value: form[name],
    required: true,
    onChange: (event) => {
      const value = event.target.value;
      setForm((previous) => ({ ...previous, [name]: value }));
    },
  });

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const payload = {
      ...form,
      year: Number(form.year),
      no_of_Rounds: Number(form.no_of_Rounds),
    };
    try {
      if (original) await updateExperience(original.id, payload);
      else await createExperience(payload);
      navigate("/experience");
    } catch (err) {
      setError(getApiError(err));
      setBusy(false);
    }
  };

  return (
    <main className="experience-archive">
      <header className="story-head">
        <div className="archive-width">
          <Link className="story-back" to="/experience">
            <FiArrowLeft /> Interview experiences
          </Link>
          <h1>
            {original ? "Edit your" : "Share your"}{" "}
            <em>interview experience</em>
          </h1>
        </div>
      </header>
      <form className="archive-width story-form" onSubmit={submit}>
        <section
          aria-labelledby="interview-details"
          className="story-form-section"
        >
          <h2 id="interview-details">Interview details</h2>
          <div className="story-fields">
            <label>
              Company
              <input {...field("company")} maxLength={100} />
            </label>
            <label>
              Job profile
              <input
                {...field("job_Profile")}
                maxLength={100}
                placeholder="e.g. Software Engineer"
              />
            </label>
            <label>
              Role type
              <select {...field("role_Type")}>
                <option value="">Select role type</option>
                <option>Internship</option>
                <option>Full Time</option>
              </select>
            </label>
            <div className="story-numbers">
              <label>
                Interview year
                <input
                  {...field("year")}
                  type="number"
                  min="1984"
                  max={new Date().getFullYear()}
                />
              </label>
              <label>
                Number of rounds
                <input {...field("no_of_Rounds")} type="number" min="1" />
              </label>
            </div>
          </div>
        </section>
        <section aria-labelledby="write-story" className="story-form-section">
          <div>
            <h2 id="write-story">Your experience</h2>
            <p className="story-hint">
              Walk through the rounds, questions you remember, and what helped
              you prepare.
            </p>
          </div>
          <div>
            <label className="story-editor-label">
              Interview write-up
              <textarea
                {...field("interview_Questions")}
                rows={9}
                placeholder="Start with your first round…"
                aria-describedby="markdown-hint"
              />
            </label>
            <p id="markdown-hint" className="story-hint">
              Markdown supported. Use ## for round headings.
            </p>
            <details className="story-preview">
              <summary>Preview write-up</summary>
              {form.interview_Questions ? (
                <div className="story-copy markdown-style">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeRaw]}
                  >
                    {form.interview_Questions}
                  </ReactMarkdown>
                </div>
              ) : (
                <p className="story-hint">
                  Your preview will appear here as you write.
                </p>
              )}
            </details>
            {error && (
              <p role="alert" className="story-error">
                {error}
              </p>
            )}
            <button className="archive-share story-submit" disabled={busy}>
              {busy
                ? "Saving…"
                : original
                ? "Update experience"
                : "Submit experience"}
            </button>
          </div>
        </section>
      </form>
    </main>
  );
};

export default PostExperience;
