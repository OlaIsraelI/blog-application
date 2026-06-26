import api from "./api";

export const getComments = async (postId) => {
  const response = await api.get(`/posts/${postId}/comments`);
  return response.data;
};

export const addComment = async (postId, data) => {
  const response = await api.post(`/posts/${postId}/comments`, data);
  return response.data;
};

export const updateComment = async (postId, commentId, data) => {
  const response = await api.patch(
    `/posts/${postId}/comments/${commentId}`,
    data,
  );
  return response.data;
};

export const deleteComment = async (postId, commentId) => {
  const response = await api.delete(`/posts/${postId}/comments/${commentId}`);
  return response.data;
};

export const likeComment = async (postId, commentId) => {
  const response = await api.post(
    `/posts/${postId}/comments/${commentId}/like`,
  );
  return response.data;
};
