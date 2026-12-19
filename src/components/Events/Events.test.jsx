import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { FilterSearchEvents } from "../../api/events";
import Events from "./Events";

jest.mock("../../api/events", () => ({ FilterSearchEvents: jest.fn() }));
jest.mock("../../hooks/useAuth", () => () => ({ user: null }));
jest.mock(
  "./EventCard",
  () =>
    ({ event }) =>
      event.title
);

test("keeps event searches across pages and resets the page when filters change", async () => {
  const firstPage = {
    results: [
      { id: 1, title: "Session one" },
      { id: 2, title: "Session two" },
    ],
    count: 5,
    next: "?page=2",
    previous: null,
  };
  FilterSearchEvents.mockResolvedValueOnce(firstPage)
    .mockResolvedValueOnce(firstPage)
    .mockResolvedValueOnce({
      results: [{ id: 5, title: "Final session" }],
      count: 5,
      next: null,
      previous: "?page=2",
    })
    .mockResolvedValueOnce({
      results: [],
      count: 0,
      next: null,
      previous: null,
    });

  render(<Events />);
  expect((await screen.findByLabelText("Previous page")).disabled).toBe(true);
  const input = screen.getByPlaceholderText("Search events...");
  fireEvent.change(input, { target: { value: "coding" } });
  fireEvent.keyDown(input, { key: "Enter" });
  const lastPage = await screen.findByLabelText("Page 3");
  screen.getByRole("region", { name: "Event results" }).scrollIntoView =
    jest.fn();
  fireEvent.click(lastPage);
  expect(await screen.findByText("Final session")).toBeTruthy();
  expect(FilterSearchEvents).toHaveBeenLastCalledWith("All", "coding", 3);
  expect(screen.getByLabelText("Next page").disabled).toBe(true);
  expect(screen.getByLabelText("Page 3").getAttribute("aria-current")).toBe(
    "page"
  );

  fireEvent.click(screen.getByRole("button", { name: "Classes" }));
  expect(
    await screen.findByText("No events found for the selected filter.")
  ).toBeTruthy();
  expect(FilterSearchEvents).toHaveBeenLastCalledWith("Class", "coding", 1);
  expect(screen.queryByRole("navigation")).toBeNull();
});
