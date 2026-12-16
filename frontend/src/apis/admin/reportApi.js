import instance from "../../utils/customizeAxios";

const URL_API = "admin/reports";

const adminGetReportsApi = (params) => {
  return instance.get(URL_API, { params });
};

const adminUpdateReportStatusApi = (reportId, status) => {
  return instance.patch(`${URL_API}/${reportId}/status`, { status });
};

export { adminGetReportsApi, adminUpdateReportStatusApi };
