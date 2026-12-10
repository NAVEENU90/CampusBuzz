import axiosInstance from "../lib/axios";

export const searchCampusBuzz = async (query, signal) => {
  const { data } = await axiosInstance.get("/search", {
    params: {
      q: query,
    },
    signal,
  });

  return data;
};