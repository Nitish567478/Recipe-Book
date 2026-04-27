import axios from "axios";

const API = "http://127.0.0.1:8000";

export const extractRecipe = (url) =>
  axios.post(`${API}/extract`, { url });

export const getRecipes = () =>
  axios.get(`${API}/recipes`);

export const deleteRecipe = (id) =>
  axios.delete(`${API}/recipes/${id}`);