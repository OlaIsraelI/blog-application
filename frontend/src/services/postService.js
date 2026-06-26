import api from "./api";

export const getPosts = async (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const url = queryString ? `/posts?${queryString}` : "/posts";
  const response = await api.get(url);
  return response.data;
};

export const getPost = async (id) => {
  const response = await api.get(`/posts/${id}`);
  return response.data;
};

export const getMyPosts = async () => {
  const response = await api.get("/posts/me/posts");
  return response.data;
};

export const createPost = async (data) => {
  const response = await api.post("/posts", data);
  return response.data;
};

export const updatePost = async (id, data) => {
  const response = await api.patch(`/posts/${id}`, data);
  return response.data;
};

export const deletePost = async (id) => {
  const response = await api.delete(`/posts/${id}`);
  return response.data;
};
export const uploadImage = async (id, formData) => {
  const response = await api.post(`/posts/${id}/upload-image`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};
