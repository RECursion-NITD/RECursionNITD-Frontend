import React from "react";
import { Link } from "react-router-dom";

const AskREC = () => {
  return (
    <div className="min-h-[92vh] mt-[8vh] w-full flex items-center justify-center px-4">
      <div className="glass-panel rounded-3xl p-8 max-w-md w-full text-center">
        <h1 className="gradient-heading text-2xl font-bold font-head mb-2">AskREC Forum</h1>
        <p className="text-slate-400 text-sm mb-6">
          Community discussions and Q&amp;A space.
        </p>
        <Link to="/" className="glass-btn-outline inline-block px-5 py-2.5 rounded-xl text-sm">
          Back Home
        </Link>
      </div>
    </div>
  );
};

export default AskREC;
