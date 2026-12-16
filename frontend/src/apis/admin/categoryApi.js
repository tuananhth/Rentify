
import instance from "../../utils/customizeAxios";

const adminGetCategoriesApi = () => {
  const URL_API = "admin/categories";

  return instance.get(URL_API);
};

const adminCreateCategoryApi = (name = "") => {
  const URL_API = "admin/categories";
  const data = {
    name,
  };

  return instance.post(URL_API, data);
};

const adminUpdateCategoryApi = (id = "", name = "") => {
  const URL_API = `admin/categories/${id}`;
  const data = {
    name,
  };

  return instance.patch(URL_API, data);
};

const adminDeleteCategoryApi = (id = "") => {
  const URL_API = `admin/categories/${id}`;

  return instance.delete(URL_API);
};

export {
  adminGetCategoriesApi,
  adminCreateCategoryApi,
  adminUpdateCategoryApi,
  adminDeleteCategoryApi,
};
