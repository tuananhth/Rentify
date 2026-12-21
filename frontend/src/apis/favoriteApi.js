import instance from "../utils/customizeAxios";

const addFavoriteApi = (roomId = "") => {
  const URL_API = "favorite";
  return instance.post(URL_API, { roomId });
};

const getMyFavoritesApi = () => {
  const URL_API = "favorite";
  return instance.get(URL_API);
};

const checkFavoriteApi = (roomId = "") => {
  const URL_API = `favorite/${roomId}`;
  return instance.get(URL_API);
};

const removeFavoriteApi = (roomId = "") => {
  const URL_API = `favorite/${roomId}`;
  return instance.delete(URL_API);
};

export {
  addFavoriteApi,
  getMyFavoritesApi,
  checkFavoriteApi,
  removeFavoriteApi,
};
