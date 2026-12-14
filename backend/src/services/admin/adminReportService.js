import reportModel from "../../models/reportModel.js";
import ApiError from "../../utils/ApiError.js";

export const adminGetReportsService = async (query = {}) => {
  try {
    const { search, status, reason } = query;

    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));

    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (reason) {
      filter.reason = reason;
    }

    if (search) {
      filter.description = {
        $regex: search,
        $options: "i",
      };
    }

    const [reports, total] = await Promise.all([
      reportModel
        .find(filter)
        .populate("userId", "userName email")
        .populate("roomId")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      reportModel.countDocuments(filter),
    ]);

    return {
      reports,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    throw error;
  }
};

export const adminUpdateReportStatusService = async (reportId, status) => {
  try {
    const report = await reportModel.findById(reportId);

    if (!report) {
      throw new ApiError(404, "Không tìm thấy báo cáo");
    }

    if (["resolved", "rejected"].includes(report.status)) {
      throw new ApiError(400, "Báo cáo đã được xử lý");
    }

    report.status = status;
    await report.save();

    return report;
  } catch (error) {
    throw error;
  }
};
