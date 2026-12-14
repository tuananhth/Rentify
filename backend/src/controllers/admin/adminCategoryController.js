import {
  adminCreateCategoryService,
  adminGetCategoriesService,
  adminUpdateCategoryService,
  adminDeleteCategoryService,
} from "../../services/admin/adminCategoryService.js";

const adminCreateCategoryController = async (req, res, next) => {
  try {
    const data = await adminCreateCategoryService(req.body);

    return res.status(201).json({
      statusCode: 201,
      success: true,
      data,
      message: "Thêm danh mục thành công!",
    });
  } catch (error) {
    next(error);
  }
};

const adminGetCategoriesController = async (req, res, next) => {
  try {
    const data = await adminGetCategoriesService();

    return res.status(200).json({
      statusCode: 200,
      success: true,
      data,
      message: "Lấy danh sách danh mục thành công!",
    });
  } catch (error) {
    next(error);
  }
};

const adminUpdateCategoryController = async (req, res, next) => {
  try {
    const data = await adminUpdateCategoryService(req.params.id, req.body);

    return res.status(200).json({
      statusCode: 200,
      success: true,
      data,
      message: "Cập nhật danh mục thành công!",
    });
  } catch (error) {
    next(error);
  }
};

const adminDeleteCategoryController = async (req, res, next) => {
  try {
    const data = await adminDeleteCategoryService(req.params.id);

    return res.status(200).json({
      statusCode: 200,
      success: true,
      data,
      message: "Xóa danh mục thành công!",
    });
  } catch (error) {
    next(error);
  }
};

export {
  adminCreateCategoryController,
  adminGetCategoriesController,
  adminUpdateCategoryController,
  adminDeleteCategoryController,
};