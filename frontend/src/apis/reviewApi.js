import instance from "../utils/customizeAxios";

const createReviewApi = (roomId = "", rating = 0, comment = "") => {
  const URL_API = "reviews";
  const data = {
    roomId,
    rating,
    comment,
  };

  return instance.post(URL_API, data);
};

const getRoomReviewsApi = (roomId = "") => {
  const URL_API = `reviews/room/${roomId}`;

  return instance.get(URL_API);
};

const getMyReviewsApi = () => {
  const URL_API = "reviews/me";

  return instance.get(URL_API);
};

const updateReviewApi = (reviewId = "", rating, comment) => {
  const URL_API = `reviews/${reviewId}`;
  const data = {
    rating,
    comment,
  };

  return instance.patch(URL_API, data);
};

const deleteReviewApi = (reviewId = "") => {
  const URL_API = `reviews/${reviewId}`;

  return instance.delete(URL_API);
};

export {
  createReviewApi,
  getRoomReviewsApi,
  getMyReviewsApi,
  updateReviewApi,
  deleteReviewApi,
};
