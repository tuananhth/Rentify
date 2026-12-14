
import instance from "../../utils/customizeAxios";

const adminGetReviewsApi = (params = {}) => {
  const URL_API = "admin/reviews";

  return instance.get(URL_API, { params });
};

const adminGetReviewDetailApi = (id = "") => {
  const URL_API = `admin/reviews/${id}`;

  return instance.get(URL_API);
};

const adminDeleteReviewApi = (id = "") => {
  const URL_API = `admin/reviews/${id}`;

  return instance.delete(URL_API);
};

export {
  adminGetReviewsApi,
  adminGetReviewDetailApi,
  adminDeleteReviewApi,
};
