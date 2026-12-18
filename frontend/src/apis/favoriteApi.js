import instance from "../utils/customizeAxios";

const addFavoriteApi = (roomId = "") => {
  const URL_API = `favorites/${roomId}`;
  return instance.post(URL_API);
};

const getMyFavoritesApi = () => {
  const URL_API = "favorites";
  return instance.get(URL_API);
};

const checkFavoriteApi = (roomId = "") => {
  const URL_API = `favorites/${roomId}`;
  return instance.get(URL_API);
};

const removeFavoriteApi = (roomId = "") => {
  const URL_API = `favorites/${roomId}`;
  return instance.delete(URL_API);
};

export {
  addFavoriteApi,
  getMyFavoritesApi,
  checkFavoriteApi,
  removeFavoriteApi,
};
