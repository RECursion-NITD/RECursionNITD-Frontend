/* eslint-disable */
import React, { useState } from "react";
import useLoading from "../../hooks/useLoading";
import Sidebar from "./Sidebar";
import SubtopicDetails from "./SubtopicDetails";
import Loader from "../Loader";
import { ContentProvider } from "../../context/ContentContext";
import { useParams } from "react-router-dom";

const GetStarted = () => {
  const { subtopicId } = useParams();
  const { loading } = useLoading();
  const [isFullScreen, setFullScreen] = useState(false);

  return loading ? (
    <Loader />
  ) : (
    <ContentProvider>
      <div className="flex justify-start min-h-[92vh] h-auto mt-[8vh] items-start w-full bg-background">
        <Sidebar
          subtopicId={subtopicId}
          isFullScreen={isFullScreen}
          setFullScreen={setFullScreen}
        />
        <SubtopicDetails subtopicId={subtopicId} />
      </div>
    </ContentProvider>
  );
};

export default GetStarted;
