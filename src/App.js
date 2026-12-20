import "./App.css";
import React, { Suspense, lazy } from "react";
import { Route, Routes } from "react-router-dom";
import Home from "./components/Home";
import Layout from "./components/Layout";
import Loader from "./components/Loader";
import { AuthProvider } from "./context/AuthContext";
import { LoadingProvider } from "./context/LoadingContext";
import { ProgressProvider } from "./components/GetStarted/LessonProgress";
import RequireAuth from "./components/RequireAuth";
import RequireAdmin from "./components/RequireAdmin";
import RequireMember from "./components/RequireMember";

const Login = lazy(() => import("./components/Login"));
const SignUp = lazy(() => import("./components/SignUp"));
const Register = lazy(() => import("./components/Register"));
const EditProfile = lazy(() => import("./components/Profile/EditProfile"));
const ResetPassword = lazy(() => import("./components/Profile/ResetPassword"));
const ResetPasswordForm = lazy(() =>
  import("./components/Profile/ResetPasswordForm")
);
const ResetPasswordSent = lazy(() =>
  import("./components/Profile/ResetPasswordSent")
);
const Team = lazy(() => import("./components/Teams/Team"));
const Alumni = lazy(() => import("./components/Teams/Alumni"));
const Events = lazy(() => import("./components/Events/Events"));
const DetailEvent = lazy(() => import("./components/Events/DetailEvent"));
const CreateEvent = lazy(() => import("./components/Events/CreateEvent"));
const AskREC = lazy(() => import("./components/AskREC"));
const BlogList = lazy(() => import("./components/Blog/BlogList"));
const BlogDetail = lazy(() => import("./components/Blog/BlogDetail"));
const BlogEditor = lazy(() => import("./components/Blog/BlogEditor"));
const Experiences = lazy(() =>
  import("./components/InterviewExperiences/Experiences")
);
const DetailedExperiencePage = lazy(() =>
  import("./components/InterviewExperiences/DetailedExperiencePage")
);
const PostExperience = lazy(() =>
  import("./components/InterviewExperiences/PostExperience")
);
const GetStarted = lazy(() => import("./components/GetStarted/GetStarted"));
const ContentsPage = lazy(() => import("./components/GetStarted/ContentsPage"));
const PracticeArena = lazy(() => import("./components/Coding/PracticeArena"));
const CodeWorkspace = lazy(() => import("./components/Coding/CodeWorkspace"));
const AdminProblemUpload = lazy(() =>
  import("./components/Coding/AdminProblemUpload")
);
const LabsHub = lazy(() => import("./components/Labs/LabsHub"));
const LabWorkspace = lazy(() => import("./components/Labs/LabWorkspace"));
const Leaderboard = lazy(() => import("./components/Leaderboard/Leaderboard"));
const UrlRedirect = lazy(() => import("./components/UrlRedirect"));
const NotFound = lazy(() => import("./components/NotFound"));

function App() {
  return (
    <LoadingProvider>
      <AuthProvider>
        <Suspense fallback={<Loader />}>
          <Routes>
            <Route path="/" element={<Layout />}>
              {/* public routes */}
              <Route path="" element={<Home />} />
              <Route path="home" element={<Home />} />
              <Route path="login" element={<Login />} />
              <Route path="signup" element={<SignUp />} />
              <Route path="register" element={<Register />} />
              <Route path="team" element={<Team />} />
              <Route path="forgot-password" element={<ResetPassword />} />
              <Route path="alumni" element={<Alumni />} />
              <Route path="events" element={<Events />} />
              <Route path="blog" element={<BlogList />} />
              <Route path="blog/detail/:blogId" element={<BlogDetail />} />
              <Route path="leaderboard" element={<Leaderboard />} />
              <Route path="get_started" element={<ProgressProvider />}>
                <Route index element={<ContentsPage />} />
                <Route path=":subtopicId" element={<GetStarted />} />
              </Route>
              <Route path="practice" element={<PracticeArena />} />
              <Route path="practice/:slug" element={<CodeWorkspace />} />
              <Route path="labs" element={<LabsHub />} />
              <Route path="labs/:slug" element={<LabWorkspace />} />
              <Route path="experience" element={<Experiences />} />
              <Route
                path="experience/detail/:experienceId"
                element={<DetailedExperiencePage />}
              />
              <Route
                path="profile/reset/:uidb64/:newtoken"
                element={<ResetPasswordForm />}
              />
              <Route path="url/:shortCode" element={<UrlRedirect />} />
              <Route path="reset/sent" element={<ResetPasswordSent />} />

              {/* private routes */}
              <Route element={<RequireAuth />}>
                <Route path="forum" element={<AskREC />} />
                <Route path="blog/add" element={<BlogEditor />} />
                <Route path="blog/edit/:blogId" element={<BlogEditor />} />
                <Route path="profile/edit" element={<EditProfile />} />
                <Route path="experience/add" element={<PostExperience />} />
                <Route element={<RequireMember />}>
                  <Route path="events/create" element={<CreateEvent />} />
                </Route>
                <Route element={<RequireAdmin />}>
                  <Route path="practice/upload" element={<AdminProblemUpload />} />
                  <Route path="practice/edit/:slug" element={<AdminProblemUpload />} />
                </Route>
              </Route>
              <Route path="events/detail/:eventId" element={<DetailEvent />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </LoadingProvider>
  );
}

export default App;
