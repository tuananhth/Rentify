import instance from "../utils/customizeAxios";

const createReportApi = (roomId = null, reason = "", description = "") => {
  const URL_API = "reports";
  const data = {
    roomId,
    reason,
    description,
  };

  return instance.post(URL_API, data);
};

const getMyReportsApi = () => {
  const URL_API = "reports";

  return instance.get(URL_API);
};

const getReportDetailApi = (reportId = "") => {
  const URL_API = `reports/${reportId}`;

  return instance.get(URL_API);
};

const deleteReportApi = (reportId = "") => {
  const URL_API = `reports/${reportId}`;

  return instance.delete(URL_API);
};

export {
  createReportApi,
  getMyReportsApi,
  getReportDetailApi,
  deleteReportApi,
};
