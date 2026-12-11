import axiosInstance from "../lib/axios";

// GET DASHBOARD STATISTICS

export const getDashboardStats = async () => {
  const { data } = await axiosInstance.get("/admin/stats");

  return data.stats;
};

// GET ALL USERS

export const getAllUsers = async () => {
  const { data } = await axiosInstance.get("/admin/users");

  return data.users;
};

// BLOCK OR UNBLOCK USER

export const toggleBlockUser = async (id) => {
  const { data } = await axiosInstance.patch(
    `/admin/users/${id}/block`
  );

  return data;
};

// GET ALL POSTS

export const getAllPosts = async () => {
  const { data } = await axiosInstance.get("/admin/posts");

  return data.posts;
};

// DELETE POST

export const deletePost = async (id) => {
  const { data } = await axiosInstance.delete(
    `/admin/posts/${id}`
  );

  return data;
};

// GET ALL COMMUNITIES

export const getAllCommunities = async () => {
  const { data } = await axiosInstance.get("/communities");

  return data.communities;
};

// CREATE COMMUNITY

export const createCommunity = async (communityData) => {
  const { data } = await axiosInstance.post(
    "/admin/communities",
    communityData
  );

  return data;
};

// UPDATE COMMUNITY

export const updateCommunity = async (id, communityData) => {
  const { data } = await axiosInstance.patch(
    `/admin/communities/${id}`,
    communityData
  );

  return data;
};

// DELETE COMMUNITY

export const deleteCommunity = async (id) => {
  const { data } = await axiosInstance.delete(
    `/admin/communities/${id}`
  );

  return data;
};

export const getAnalytics = async (days = 7, signal) => {
  const { data } = await axiosInstance.get(
    "/admin/analytics",
    {
      params: { days },
      signal,
    }
  );

  return data.analytics;
};