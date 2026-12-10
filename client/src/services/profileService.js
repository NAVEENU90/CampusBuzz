import axiosInstance from "../lib/axios";

// GET USER PROFILE

export const getProfile = async () => {
  const { data } = await axiosInstance.get("/auth/me");

  return data.user;
};

// UPDATE USER PROFILE

export const updateProfile = async (profileData) => {
  const { data } = await axiosInstance.patch(
    "/profile",
    profileData
  );

  return data;
};

// CHANGE PASSWORD

export const changePassword = async (passwordData) => {
  const { data } = await axiosInstance.patch(
    "/profile/password",
    passwordData
  );

  return data;
};