import { Link, Navigate, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import React, { useState, useEffect } from "react";
import useLoading from "../../hooks/useLoading";
import Loader from "../Loader";
import emaill from "../../assets/images/email.svg";
import { useToast } from "@chakra-ui/react";

const ResetPassword = () => {
  const location = useLocation();
  const from = location.state?.from.pathname || "/";

  const { token, resetUserPassword, setStatus, status } = useAuth();
  const toast = useToast();

  const [email, setEmail] = useState("");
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
      title: "Processing request...",
      description: "Please wait...",
      status: "info",
      position: "top",
      duration: null,
      isClosable: false,
    });

    try {
      await resetUserPassword({ email });
    } catch (error) {
      console.error("Password reset failed", error);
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
          <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-[#58CDFF]/15 blur-3xl pointer-events-none" />
          <form onSubmit={handleFormSubmit} className="relative z-10 w-full">
            <div className="text-center mb-7">
              <h1 className="gradient-heading text-3xl font-extrabold font-head">
                Password Reset
              </h1>
              <p className="text-slate-400 text-sm mt-2">
                Enter your registered email to receive reset instructions.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center glass-input rounded-xl overflow-hidden">
                <div className="px-3 py-2.5 border-r border-white/10 bg-white/5 flex items-center justify-center">
                  <img src={emaill} alt="Email" className="w-5 h-5" />
                </div>
                <input
                  placeholder="Email address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={status === "submitting"}
                  className="w-full bg-transparent text-white px-3.5 py-2.5 text-sm focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={status === "submitting"}
                className="glass-btn-primary w-full py-3 rounded-xl text-sm uppercase tracking-wider disabled:opacity-60"
              >
                {status === "submitting" ? "Sending..." : "Reset Password"}
              </button>

              <p className="text-center text-sm text-slate-400 pt-2">
                Remembered your password?{" "}
                <Link to="/login" className="text-[#58CDFF] font-semibold hover:underline">
                  Back to Login
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default ResetPassword;
