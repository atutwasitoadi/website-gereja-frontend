import api from "./api";

export const getHome = () => api.get("/home").then((r) => r.data);
export const getProfile = () => api.get("/profile").then((r) => r.data);
export const getSchedules = (month) =>
  api.get("/schedules", { params: { month } }).then((r) => r.data);
export const getNewsList = (page = 1) =>
  api.get("/news", { params: { page } }).then((r) => r.data);
export const getNewsDetail = (slug) =>
  api.get(`/news/${slug}`).then((r) => r.data);
export const getAlbums = () => api.get("/galleries").then((r) => r.data);
export const getAlbum = (slug) => api.get(`/galleries/${slug}`).then((r) => r.data);
export const sendPrayer = (payload) =>
  api.post("/prayer-requests", payload).then((r) => r.data);