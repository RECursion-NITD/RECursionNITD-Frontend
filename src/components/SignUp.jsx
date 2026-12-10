import { Link, Navigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import React, { useState, useEffect } from "react";
import useLoading from "../hooks/useLoading";
import Loader from "./Loader";
import Usericon from "../assets/images/userr.svg";
import passicon from "../assets/images/password.svg";
import loginicon from "../assets/images/login_svg.svg";
import emaill from "../assets/images/email.svg";
import { useToast } from "@chakra-ui/react";

const SignUp = () => {
  const location = useLocation();
  const from = location.state?.from.pathname || "/";
  const { token, setStatus, status, registerUser } = useAuth();
  const toast = useToast();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const { loading, setLoading } = useLoading();

  useEffect(() => {
    if (token) {
      setLoading(false);
      setStatus("typing");
    }
  }, [token, setLoading, setStatus]);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setStatus("submitting");

    const sendingToastId = toast({
      title: "Creating account...",
      description: "Please wait...",
      status: "info",
      position: "top",
      duration: null,
      isClosable: false,
    });

    try {
      const formData = { username, email, password, confirmPassword };
      await registerUser(formData);
    } catch (error) {
      console.error("Registration failed", error);
    } finally {
      toast.close(sendingToastId);
    }
  };

  if (loading) {
    return <Loader />;
  }

  return (
    <>
      {token && <Navigate to={from} />}
      <div className="min-h-[92vh] mt-[8vh] w-full flex items-center justify-center px-4 py-12">
        <div className="glass-panel rounded-3xl p-7 sm:p-10 w-full max-w-md relative overflow-hidden">
          <div className="absolute -top-20 -left-20 w-44 h-44 rounded-full bg-[#58CDFF]/15 blur-3xl pointer-events-none" />

          <form onSubmit={handleFormSubmit} className="relative z-10 w-full">
            <div className="flex flex-col items-center mb-7">
              <img src={loginicon} alt="Sign Up Icon" className="w-20 mb-3" />
              <h1 className="gradient-heading text-3xl font-extrabold font-head">
                Create Account
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                Join the RECursion coding community
              </p>
            </div>

            <div className="space-y-3.5">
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

              {/* Email */}
              <div className="flex items-center glass-input rounded-xl overflow-hidden">
                <div className="px-3 py-2.5 border-r border-white/10 bg-white/5 flex items-center justify-center">
                  <img src={emaill} alt="Email" className="w-5 h-5" />
                </div>
                <input
                  placeholder="Email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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

              {/* Confirm Password */}
              <div className="flex items-center glass-input rounded-xl overflow-hidden">
                <div className="px-3 py-2.5 border-r border-white/10 bg-white/5 flex items-center justify-center">
                  <img src={passicon} alt="Confirm Password" className="w-5 h-5" />
                </div>
                <input
                  placeholder="Confirm Password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={status === "submitting"}
                  className="w-full bg-transparent text-white px-3.5 py-2.5 text-sm focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={status === "submitting"}
                className="glass-btn-primary w-full py-3 rounded-xl text-sm uppercase tracking-wider mt-3 disabled:opacity-60"
              >
                {status === "submitting" ? "Creating Account..." : "Sign Up"}
              </button>

              <p className="text-center text-sm text-slate-300 pt-3">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-bold text-[#58CDFF] hover:underline"
                >
                  Log In
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default SignUp;
