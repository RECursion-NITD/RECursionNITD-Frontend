import React from "react";
import { Link } from "react-router-dom";

const Register = () => {
  return (
    <div className="min-h-[92vh] mt-[8vh] w-full flex items-center justify-center px-4">
      <div className="glass-panel rounded-3xl p-8 max-w-md w-full text-center">
        <h1 className="gradient-heading text-2xl font-bold font-head mb-2">Register</h1>
        <p className="text-slate-400 text-sm mb-6">
          Create your RECursion account to get started.
        </p>
        <Link to="/signup" className="glass-btn-primary inline-block px-6 py-2.5 rounded-xl text-sm">
          Go to Sign Up
        </Link>
      </div>
    </div>
  );
};

export default Register;
