import React from "react";
import { Link } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";

const NotFound = () => {
  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4 relative">
      <div className="glass-ambient-bg" />
      <div className="glass-ambient-grid" />
      <div className="glass-panel relative z-10 rounded-3xl p-8 sm:p-12 max-w-md w-full text-center">
        <p className="text-6xl font-black font-head gradient-heading mb-3">404</p>
        <h1 className="text-xl font-bold text-white mb-2">Page Not Found</h1>
        <p className="text-slate-400 text-sm mb-7">
          The requested URL was not found on this server.
        </p>
        <Link
          to="/"
          className="glass-btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm"
        >
          <FaArrowLeft />
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
