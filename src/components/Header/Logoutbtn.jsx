import React from "react";
import { useDispatch } from "react-redux";
import authService from "../../appwrite/auth";
import { logout } from "../../Store/authSlice";

function Logoutbtn() {
  const dispatch = useDispatch();
  const logoutHandler = () => {
    authService.logout().then(() => {
      dispatch(logout());
    });
  };
  return (
    <button
      className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-mute transition-colors hover:border-brand hover:text-brand"
      onClick={logoutHandler}
    >
      Log out
    </button>
  );
}

export default Logoutbtn;
