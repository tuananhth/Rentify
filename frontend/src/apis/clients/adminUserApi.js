import instance from "../../utils/customizeAxios";

const adminGetUsersApi = (params = {}) => {
  const URL_API = "admin/users";

  return instance.get(URL_API, { params });
};

const adminGetUserDetailApi = (id = "") => {
  const URL_API = `admin/users/${id}`;

  return instance.get(URL_API);
};

const adminUpdateUserStatusApi = (id = "", status = "") => {
  const URL_API = `admin/users/${id}/status`;
  const data = {
    status,
  };

  return instance.patch(URL_API, data);
};

export {
  adminGetUsersApi,
  adminGetUserDetailApi,
  adminUpdateUserStatusApi,
};
