import React, { createContext, useContext, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { useToast } from "@chakra-ui/react";
import useAuth from "../../hooks/useAuth";
import { getProgress, saveCompletion } from "../../api/getStarted";

const Progress = createContext(null);
export const useProgress = () => useContext(Progress);
const guestKey = "recursion.guest.completedLessons";

function readGuestProgress() {
  try {
    const ids = JSON.parse(localStorage.getItem(guestKey) || "[]");
    return new Set(Array.isArray(ids) ? ids : []);
  } catch {
    return new Set();
  }
}

function withCompletion(ids, id, checked) {
  const updated = new Set(ids);
  if (checked) updated.add(id);
  else updated.delete(id);
  return updated;
}

export function ProgressProvider({ children }) {
  const { user, token } = useAuth();
  return (
    <ProgressStore
      key={user?.id ?? "guest"}
      signedIn={!!user}
      access={token?.access}
    >
      {children ?? <Outlet />}
    </ProgressStore>
  );
}

function ProgressStore({ children, signedIn, access }) {
  const toast = useToast();
  const [completed, setCompleted] = useState(() =>
    signedIn ? null : readGuestProgress()
  );
  const [pending, setPending] = useState(new Set());
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const ready = completed !== null;

  useEffect(() => {
    if (!signedIn) {
      const sync = (event) => {
        if (!event.key || event.key === guestKey)
          setCompleted(readGuestProgress());
      };
      window.addEventListener("storage", sync);
      return () => window.removeEventListener("storage", sync);
    }
    if (ready) return;

    let active = true;
    setFailed(false);
    getProgress(access)
      .then((ids) => {
        if (!Array.isArray(ids)) throw new Error("Invalid progress");
        if (active) setCompleted(new Set(ids));
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [signedIn, access, attempt, ready]);

  async function toggle(id) {
    if (!completed || pending.has(id)) return;
    const checked = !completed.has(id);
    const next = withCompletion(completed, id, checked);
    setCompleted(next);

    if (!signedIn) {
      try {
        localStorage.setItem(guestKey, JSON.stringify([...next]));
      } catch {
        toast({
          status: "warning",
          title: "Progress is only available until you leave this page.",
        });
      }
      return;
    }

    setPending((ids) => withCompletion(ids, id, true));
    try {
      await saveCompletion(access, id, checked);
    } catch {
      setCompleted((ids) => withCompletion(ids, id, !checked));
      toast({
        status: "error",
        title: "Couldn’t save progress. Please try again.",
      });
    } finally {
      setPending((ids) => withCompletion(ids, id, false));
    }
  }

  return (
    <Progress.Provider
      value={{
        completed,
        pending,
        toggle,
        signedIn,
        failed,
        retry: () => setAttempt((n) => n + 1),
      }}
    >
      {children}
    </Progress.Provider>
  );
}
