import instance from "../utils/customizeAxios";

const getCategoriesApi = () => {
  const URL_API = "categories";
  return instance.get(URL_API);
};

export { getCategoriesApi };
