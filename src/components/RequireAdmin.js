import React from "react";
import { useLocation, Navigate, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { ROLES } from "../utils/roles";

const RequireAdmin = () => {
  const { user } = useAuth();
  const location = useLocation();
  const isAdmin = Number(user?.role) === ROLES.ADMIN;

  return isAdmin ? (
    <Outlet />
  ) : (
    <Navigate to="/practice" state={{ from: location }} replace />
  );
};

export default RequireAdmin;
