import { Link, Navigate, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import React, { useEffect } from "react";
import useLoading from "../../hooks/useLoading";
import Loader from "../Loader";
import { FaEnvelopeOpenText } from "react-icons/fa";

const ResetPasswordSent = () => {
  const location = useLocation();
  const from = location.state?.from.pathname || "/";
  const { token, setStatus } = useAuth();
  const { loading, setLoading } = useLoading();

  useEffect(() => {
    if (token) {
      setLoading(false);
      setStatus("typing");
    }
  }, [token, setLoading, setStatus]);

  if (loading) {
    return <Loader />;
  }

  return (
    <>
      {token && <Navigate to={from} />}
      <div className="min-h-[92vh] mt-[8vh] w-full flex items-center justify-center px-4 py-12">
        <div className="glass-panel rounded-3xl p-8 sm:p-10 w-full max-w-md text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#58CDFF]/15 border border-[#58CDFF]/30 text-[#58CDFF] flex items-center justify-center mx-auto mb-5">
            <FaEnvelopeOpenText size={28} />
          </div>
          <h1 className="gradient-heading text-2xl font-extrabold font-head mb-3">
            Check Your Inbox
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed mb-6">
            We have emailed you instructions for setting your password, if an
            account exists with the email you entered. You should receive them
            shortly.
          </p>
          <Link
            to="/login"
            className="glass-btn-outline inline-block px-6 py-2.5 rounded-xl text-sm"
          >
            Return to Login
          </Link>
        </div>
      </div>
    </>
  );
};

export default ResetPasswordSent;
