import { Navigate, useLocation, useParams } from "react-router-dom";
import { useToast } from "@chakra-ui/react";
import useAuth from "../../hooks/useAuth";
import React, { useState, useEffect } from "react";
import useLoading from "../../hooks/useLoading";
import Loader from "../Loader";
import passicon from "../../assets/images/password.svg";
import loginicon from "../../assets/images/login_svg.svg";

const ResetPasswordForm = () => {
  const location = useLocation();
  const from = location.state?.from.pathname || "/";
  const { uidb64, newtoken } = useParams();
  const { token, setStatus, status, resetPasswordSubmit } = useAuth();
  const toast = useToast();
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
    if (password !== confirmPassword) {
      toast({
        title: "Passwords do not match",
        description: "Please ensure both passwords are the same.",
        status: "error",
        duration: 3000,
        isClosable: true,
        position: "top",
      });
      return;
    }
    setStatus("submitting");
    await resetPasswordSubmit({ uidb64, newtoken, password, confirmPassword });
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
            <div className="flex flex-col items-center mb-7">
              <img src={loginicon} alt="Password Reset" className="w-20 mb-3" />
              <h1 className="gradient-heading text-2xl sm:text-3xl font-extrabold font-head text-center">
                Enter New Password
              </h1>
            </div>

            <div className="space-y-4">
              <div className="flex items-center glass-input rounded-xl overflow-hidden">
                <div className="px-3 py-2.5 border-r border-white/10 bg-white/5 flex items-center justify-center">
                  <img src={passicon} alt="Password" className="w-5 h-5" />
                </div>
                <input
                  placeholder="New Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={status === "submitting"}
                  className="w-full bg-transparent text-white px-3.5 py-2.5 text-sm focus:outline-none"
                />
              </div>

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
                className="glass-btn-primary w-full py-3 rounded-xl text-sm uppercase tracking-wider disabled:opacity-60"
              >
                {status === "submitting" ? "Submitting..." : "Update Password"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default ResetPasswordForm;
