import instance from "../../utils/customizeAxios";

const adminDashboardApi = () => {
  const URL_API = "admin/dashboard";
  return instance.get(URL_API);
};

export {
  adminDashboardApi,
};
//