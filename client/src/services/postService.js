import axiosInstance from "../lib/axios";

// NOTIFY COMPONENTS

const notifyPostUpdate = () => {
  window.dispatchEvent(new Event("posts:updated"));
};

// GET ALL POSTS

export const getPosts = async ({
  sort = "new",
  page = 1,
  community,
} = {}) => {
  const { data } = await axiosInstance.get("/posts", {
    params: {
      sort,
      page,
      community,
    },
  });

  return data;
};

// GET SINGLE POST

export const getPostById = async (id) => {
  const { data } = await axiosInstance.get(`/posts/${id}`);

  return data.post;
};

// CREATE POST

export const createPost = async (postData) => {
  const { data } = await axiosInstance.post(
    "/posts",
    postData
  );

  notifyPostUpdate();

  return data;
};

// DELETE POST

export const deletePost = async (id) => {
  const { data } = await axiosInstance.delete(
    `/posts/${id}`
  );

  notifyPostUpdate();

  return data;
};

// VOTE POST

export const votePost = async (id, value) => {
  const { data } = await axiosInstance.patch(
    `/posts/${id}/vote`,
    { value }
  );

  notifyPostUpdate();

  return data;
};

// GET COMMENTS

export const getComments = async (id) => {
  const { data } = await axiosInstance.get(
    `/posts/${id}/comments`
  );

  return data.comments;
};

// CREATE COMMENT

export const createComment = async (id, content) => {
  const { data } = await axiosInstance.post(
    `/posts/${id}/comments`,
    { content }
  );

  return data;
};