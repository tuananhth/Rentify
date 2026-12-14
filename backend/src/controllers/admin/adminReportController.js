import {
  adminGetReportsService,
  adminUpdateReportStatusService,
} from "../../services/admin/adminReportService.js";

export const adminGetReportsController = async (req, res, next) => {
  try {
    const result = await adminGetReportsService(req.query);

    return res.status(200).json({
      success: true,
      message: "Lấy danh sách báo cáo thành công",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const adminUpdateReportStatusController = async (req, res, next) => {
  try {
    const { reportId } = req.params;
    const { status } = req.body;

    const report = await adminUpdateReportStatusService(reportId, status);

    return res.status(200).json({
      success: true,
      message: "Cập nhật trạng thái báo cáo thành công",
      data: report,
    });
  } catch (error) {
    next(error);
  }
};