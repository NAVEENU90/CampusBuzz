import axiosInstance from "../lib/axios";

// GET ALL COMMUNITIES

export const getCommunities = async () => {
  const { data } = await axiosInstance.get("/communities");

  return data.communities;
};

// GET SINGLE COMMUNITY

export const getCommunityById = async (id) => {
  const { data } = await axiosInstance.get(
    `/communities/${id}`
  );

  return data.community;
};

// JOIN OR LEAVE COMMUNITY

export const toggleMembership = async (id) => {
  const { data } = await axiosInstance.post(
    `/communities/${id}/join`
  );

  window.dispatchEvent(
    new Event("communities:updated")
  );

  return data;
};