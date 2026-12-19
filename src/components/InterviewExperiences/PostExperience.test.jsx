/* eslint camelcase: ["error", { properties: "never" }] -- Fixtures use API field names. */
import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { createExperience, updateExperience } from "../../api/experiences";
import PostExperience from "./PostExperience";

jest.mock("../../api/experiences", () => ({
  createExperience: jest.fn(),
  updateExperience: jest.fn(),
}));
jest.mock(
  "react-markdown",
  () =>
    ({ children }) =>
      children
);
jest.mock("remark-gfm", () => () => {});
jest.mock("rehype-raw", () => () => {});

function openForm(state) {
  render(
    <MemoryRouter initialEntries={[{ pathname: "/experience/add", state }]}>
      <Routes>
        <Route path="/experience/add" element={<PostExperience />} />
        <Route path="/experience" element={<h1>Archive</h1>} />
      </Routes>
    </MemoryRouter>
  );
}

test("prefills a saved experience and updates its original record", async () => {
  const experience = {
    id: 14,
    company: "Example",
    year: 2020,
    job_Profile: "Engineer",
    role_Type: "Internship",
    no_of_Rounds: 2,
    interview_Questions: "First round",
  };
  openForm({ isEdit: true, experience });
  expect(screen.getByLabelText("Interview write-up").value).toBe("First round");
  fireEvent.change(screen.getByLabelText("Interview write-up"), {
    target: { value: "Revised round" },
  });
  fireEvent.click(screen.getByText("Update experience"));
  const { id, ...fields } = experience;
  await waitFor(() =>
    expect(updateExperience).toHaveBeenCalledWith(id, {
      ...fields,
      interview_Questions: "Revised round",
    })
  );
  expect(await screen.findByText("Archive")).toBeTruthy();
});

test("submits a new write-up and preserves its text on a failed save", async () => {
  createExperience
    .mockRejectedValueOnce(new Error("Offline"))
    .mockResolvedValueOnce({});
  openForm();
  for (const [label, value] of Object.entries({
    Company: "Example",
    "Job profile": "Engineer",
    "Role type": "Full Time",
    "Interview write-up": "Technical round",
  })) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  fireEvent.click(screen.getByText("Submit experience"));
  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(screen.getByLabelText("Interview write-up").value).toBe(
    "Technical round"
  );
  fireEvent.click(screen.getByText("Submit experience"));
  expect(await screen.findByText("Archive")).toBeTruthy();
});
