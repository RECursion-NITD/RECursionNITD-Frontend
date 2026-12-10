import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import React, { useState, useEffect } from "react";
import useLoading from "../hooks/useLoading";
import Loader from "./Loader";
import Glogin from "./GoogleLogin/Glogin";
import Usericon from "../assets/images/userr.svg";
import passicon from "../assets/images/password.svg";
import loginicon from "../assets/images/login_svg.svg";
import { getProfile } from "../api/userInfo";
import { useToast } from "@chakra-ui/react";

const Login = () => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const toast = useToast();

  const stateFrom = location.state?.from;
  let from = "/";
  if (stateFrom) {
    from = stateFrom.pathname + (stateFrom.search || "");
  }
  const targetPath = from === "/login" ? "/" : from;

  const { token, loginUser, setStatus, status, logoutUser } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const { loading, setLoading } = useLoading();
  const [justLoggedInWithGoogle, setJustLoggedInWithGoogle] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const currentActivated = searchParams.get("activated");
    const stateActivated = location.state?.from?.search?.includes("activated=true");

    if (currentActivated === "true" || stateActivated) {
      toast({
        title: "Account Activated",
        description: "Your account has been successfully activated. Please log in.",
        status: "success",
        duration: 5000,
        isClosable: true,
        position: "top",
      });
    }
  }, [searchParams, location.state, toast]);

  useEffect(() => {
    const checkProfileAndRedirect = async () => {
      if (token) {
        if (justLoggedInWithGoogle) {
          navigate("/profile/edit");
          return;
        }

        setLoading(true);
        try {
          const profile = await getProfile();
          const isNameMissing =
            !profile?.name ||
            (typeof profile.name === "string" && profile.name.trim() === "");
          const isCollegeMissing =
            !profile?.college ||
            (typeof profile.college === "string" &&
              profile.college.trim() === "");

          if (isNameMissing || isCollegeMissing) {
            navigate("/profile/edit");
          } else {
            navigate(targetPath);
          }
        } catch (error) {
          console.error("Error checking profile:", error);
          if (error.response?.status === 401) {
            if (logoutUser) logoutUser();
          } else {
            navigate("/profile/edit");
          }
        } finally {
          setLoading(false);
          setStatus("typing");
        }
      }
    };
    checkProfileAndRedirect();
  }, [token, justLoggedInWithGoogle]);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setStatus("submitting");
    const formData = { username, password, rememberMe };
    await loginUser(formData);
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <div className="min-h-[92vh] mt-[8vh] w-full flex items-center justify-center px-4 py-12">
      <div className="glass-panel rounded-3xl p-7 sm:p-10 w-full max-w-md relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-44 h-44 rounded-full bg-[#58CDFF]/15 blur-3xl pointer-events-none" />

        <form onSubmit={handleFormSubmit} className="relative z-10 w-full">
          <div className="flex flex-col items-center mb-7">
            <img src={loginicon} alt="Login Icon" className="w-20 mb-3" />
            <h1 className="gradient-heading text-3xl font-extrabold font-head">
              Welcome Back
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Sign in to continue to RECursion
            </p>
          </div>

          <div className="space-y-4">
            {/* Username */}
            <div className="flex items-center glass-input rounded-xl overflow-hidden">
              <div className="px-3 py-2.5 border-r border-white/10 bg-white/5 flex items-center justify-center">
                <img src={Usericon} alt="User" className="w-5 h-5" />
              </div>
              <input
                placeholder="Username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={status === "submitting"}
                className="w-full bg-transparent text-white px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>

            {/* Password */}
            <div className="flex items-center glass-input rounded-xl overflow-hidden">
              <div className="px-3 py-2.5 border-r border-white/10 bg-white/5 flex items-center justify-center">
                <img src={passicon} alt="Password" className="w-5 h-5" />
              </div>
              <input
                placeholder="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={status === "submitting"}
                className="w-full bg-transparent text-white px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm pt-1">
              <label
                htmlFor="remember-me"
                className="flex items-center gap-2 text-slate-300 cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  id="remember-me"
                  checked={rememberMe}
                  onChange={() => setRememberMe((prev) => !prev)}
                  disabled={status === "submitting"}
                  className="accent-[#58CDFF] rounded cursor-pointer"
                />
                Remember me
              </label>

              <Link
                to="/forgot-password"
                className="text-[#58CDFF] hover:underline font-medium"
              >
                Forgot your password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={status === "submitting"}
              className="glass-btn-primary w-full py-3 rounded-xl text-sm uppercase tracking-wider mt-2 disabled:opacity-60"
            >
              {status === "submitting" ? "Logging in..." : "Log In"}
            </button>

            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-white/10" />
              <span className="px-3 text-xs uppercase tracking-wider text-slate-500">
                or
              </span>
              <div className="flex-grow border-t border-white/10" />
            </div>

            <Glogin setJustLoggedInWithGoogle={setJustLoggedInWithGoogle} />

            <p className="text-center text-sm text-slate-300 pt-2">
              Do not have an account?{" "}
              <Link
                to="/signup"
                className="font-bold text-[#58CDFF] hover:underline"
              >
                Sign Up
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
