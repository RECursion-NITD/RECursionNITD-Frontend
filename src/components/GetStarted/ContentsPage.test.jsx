import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { getContents, getProgress, saveCompletion } from "../../api/getStarted";
import useAuth from "../../hooks/useAuth";
import { ProgressProvider } from "./LessonProgress";
import ContentsPage from "./ContentsPage";

jest.mock("../../api/getStarted", () => ({
  getContents: jest.fn(),
  getProgress: jest.fn(),
  saveCompletion: jest.fn(),
}));
jest.mock("../../hooks/useAuth", () => jest.fn());

beforeEach(() => {
  localStorage.clear();
  useAuth.mockReturnValue({ user: null });
});

/* eslint-disable camelcase -- Match the curriculum API response fields. */
const levels = [
  {
    Number: 0,
    Level_title: "Apprentice",
    topic: [
      {
        id: 1,
        Topic_title: "Basics of C++",
        subtopic: [{ id: 21, sub_topic: "Introduction" }],
      },
      {
        id: 2,
        Topic_title: "Mathematics",
        subtopic: [
          { id: 6, sub_topic: "Modular Arithmetic", problem_count: 1 },
        ],
      },
    ],
  },
  {
    Number: 11,
    Level_title: "OS Core",
    topic: [
      {
        id: 3,
        Topic_title: "Concurrency",
        subtopic: [{ id: 97, sub_topic: "Deadlocks" }],
      },
    ],
  },
];
/* eslint-enable camelcase */

function renderRoadmap() {
  getContents.mockResolvedValueOnce(levels);
  return render(
    <MemoryRouter>
      <ProgressProvider>
        <ContentsPage />
      </ProgressProvider>
    </MemoryRouter>
  );
}

test("opens parallel topics independently and keeps the original lesson URLs", async () => {
  renderRoadmap();
  const first = await screen.findByText("Basics of C++");
  const second = screen.getByText("Mathematics");
  expect(first.closest("details").open).toBe(false);
  fireEvent.click(first);
  fireEvent.click(second);
  expect(first.closest("details").open).toBe(true);
  expect(second.closest("details").open).toBe(true);
  expect(screen.getByText("Introduction").closest("a").pathname).toBe(
    "/get_started/21"
  );
  expect(screen.getByText("1 problem").closest("a").pathname).toBe(
    "/get_started/6"
  );
});

test("search expands matches within the selected track and clears back to it", async () => {
  renderRoadmap();
  const search = await screen.findByRole("searchbox");
  fireEvent.change(search, { target: { value: " MODULAR " } });
  expect(screen.getByText("Mathematics").closest("details").open).toBe(true);
  expect(screen.queryByText("Basics of C++")).toBeNull();
  fireEvent.click(screen.getByText("CS Core & SWE"));
  expect(screen.getByText(/No lessons match/)).toBeTruthy();
  fireEvent.click(screen.getByLabelText("Clear search"));
  expect(screen.getByText("Start learning").pathname).toBe("/get_started/97");
  expect(screen.queryByText("Mathematics")).toBeNull();
  fireEvent.click(screen.getByText("DSA & CP"));
  expect(screen.queryByText("Concurrency")).toBeNull();
  expect(screen.getByText("Start learning").pathname).toBe("/get_started/21");
});

test("retries a failed curriculum request", async () => {
  getContents.mockRejectedValueOnce(new Error("Network error"));
  renderRoadmap();
  fireEvent.click(await screen.findByText("Try again"));
  expect(await screen.findByText("Mathematics")).toBeTruthy();
});

test("guest checkmarks persist and search keeps the full level denominator", async () => {
  const view = renderRoadmap();
  fireEvent.click(await screen.findByText("Basics of C++"));
  fireEvent.click(screen.getByLabelText("Completed: Introduction"));
  expect(screen.getByText("Continue learning").pathname).toBe("/get_started/6");
  view.unmount();
  renderRoadmap();
  const search = await screen.findByRole("searchbox");
  fireEvent.change(search, { target: { value: "Modular" } });
  const bar = screen.getByLabelText("Level 0 progress");
  expect([bar.value, bar.max]).toEqual([1, 2]);
  expect(screen.getByText("50%")).toBeTruthy();
  const checkbox = screen.getByLabelText("Completed: Modular Arithmetic");
  fireEvent.click(checkbox);
  expect(screen.getByText("100%")).toBeTruthy();
  fireEvent.click(checkbox);
  expect(bar.value).toBe(1);
  expect(saveCompletion).not.toHaveBeenCalled();
});

test("account progress retries a failed load and saves both completion states", async () => {
  useAuth.mockReturnValue({ user: { id: 5 }, token: { access: "test" } });
  getProgress
    .mockRejectedValueOnce(new Error("Offline"))
    .mockResolvedValueOnce([]);
  saveCompletion.mockResolvedValue(undefined);
  renderRoadmap();
  fireEvent.click(await screen.findByText("Try again"));
  const bar = await screen.findByLabelText("Level 0 progress");
  fireEvent.click(screen.getByText("Basics of C++"));
  const checkbox = screen.getByLabelText("Completed: Introduction");
  for (const checked of [true, false]) {
    fireEvent.click(checkbox);
    await waitFor(() => expect(checkbox.disabled).toBe(false));
    expect(saveCompletion).toHaveBeenLastCalledWith("test", 21, checked);
    expect(bar.value).toBe(Number(checked));
  }
});

test("account progress uses the API and rolls back an unsuccessful update", async () => {
  useAuth.mockReturnValue({ user: { id: 5 }, token: { access: "test" } });
  getProgress.mockResolvedValueOnce([21]);
  saveCompletion.mockRejectedValueOnce(new Error("Offline"));
  renderRoadmap();
  fireEvent.click(await screen.findByText("Basics of C++"));
  const checkbox = screen.getByLabelText("Completed: Introduction");
  await waitFor(() => expect(checkbox.checked).toBe(true));
  fireEvent.click(checkbox);
  expect(saveCompletion).toHaveBeenCalledWith("test", 21, false);
  await waitFor(() => expect(checkbox.checked).toBe(true));
});
