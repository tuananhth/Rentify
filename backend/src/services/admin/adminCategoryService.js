import ApiError from "../../utils/ApiError.js";
import redis from "../../configs/redis.js";
import categoryModel from "../../models/categoryModel.js";
import roomModel from "../../models/roomModel.js";
import slugify from "../../utils/slugify.js";
import mongoose from "mongoose";

const adminCreateCategoryService = async (data = {}) => {
  try {
    const { name, description = "", parentId = null } = data;
    const slug = slugify(name);

    const existingCategory = await categoryModel.findOne({ slug });

    if (existingCategory) {
      throw new ApiError(409, "Tên danh mục đã tồn tại!");
    }

    if (parentId) {
      if (!mongoose.isValidObjectId(parentId)) {
        throw new ApiError(400, "ID danh mục cha không hợp lệ!");
      }

      const parentCategory = await categoryModel.findById(parentId);

      if (!parentCategory) {
        throw new ApiError(404, "Danh mục cha không tồn tại!");
      }
    }

    const res = await categoryModel.create({
      name: name.trim(),
      slug,
      description,
      parentId,
    });

    await redis.del("categories:all");

    return res;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error.code === 11000) throw new ApiError(409, "Tên danh mục đã tồn tại!");
    throw new ApiError(400, error.message || "Đã xảy ra lỗi khi tạo danh mục!");
  }
};

const adminGetCategoriesService = async () => {
  try {
    const cacheKey = "categories:all";
    const cachedData = await redis.get(cacheKey);

    if (cachedData) {
      return JSON.parse(cachedData);
    }

    const res = await categoryModel
      .find()
      .populate("parentId", "name slug")
      .sort({ createdAt: -1 });

    await redis.set(cacheKey, JSON.stringify(res), "EX", 60 * 60);

    return res;
  } catch (error) {
    throw new ApiError(400, error.message || "Đã xảy ra lỗi khi lấy danh sách danh mục!");
  }
};

const adminUpdateCategoryService = async (id = "", data = {}) => {
  try {
    if (!mongoose.isValidObjectId(id)) {
      throw new ApiError(400, "ID danh mục không hợp lệ!");
    }

    const { name, description, parentId, isActive } = data;
    const category = await categoryModel.findById(id);

    if (!category) {
      throw new ApiError(404, "Danh mục không tồn tại!");
    }

    if (name !== undefined) {
      const slug = slugify(name);

      const existingCategory = await categoryModel.findOne({
        slug,
        _id: { $ne: id },
      });

      if (existingCategory) {
        throw new ApiError(409, "Tên danh mục đã tồn tại!");
      }

      category.name = name.trim();
      category.slug = slug;
    }

    if (description !== undefined) {
      category.description = description;
    }

    if (parentId !== undefined) {
      if (parentId) {
        if (!mongoose.isValidObjectId(parentId)) {
          throw new ApiError(400, "ID danh mục cha không hợp lệ!");
        }

        let currentParent = await categoryModel.findById(parentId);

        if (!currentParent) {
          throw new ApiError(404, "Danh mục cha không tồn tại!");
        }

        while (currentParent) {
          if (currentParent._id.toString() === id.toString()) {
            throw new ApiError(400, "Không thể tạo vòng lặp danh mục!");
          }

          if (!currentParent.parentId) break;

          currentParent = await categoryModel.findById(currentParent.parentId);
        }
      }

      category.parentId = parentId || null;
    }

    if (isActive !== undefined) {
      category.isActive = isActive;
    }

    await category.save();
    await redis.del("categories:all");

    return category;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error.code === 11000) throw new ApiError(409, "Tên danh mục đã tồn tại!");
    throw new ApiError(400, error.message || "Đã xảy ra lỗi khi cập nhật danh mục!");
  }
};

const adminDeleteCategoryService = async (id = "") => {
  try {
    if (!mongoose.isValidObjectId(id)) {
      throw new ApiError(400, "ID danh mục không hợp lệ!");
    }

    const category = await categoryModel.findById(id);

    if (!category) {
      throw new ApiError(404, "Danh mục không tồn tại!");
    }

    const [room, childCategory] = await Promise.all([
      roomModel.findOne({ categoryId: id }),
      categoryModel.findOne({ parentId: id }),
    ]);

    if (room) {
      throw new ApiError(400, "Không thể xóa danh mục đang được sử dụng bởi phòng trọ!");
    }

    if (childCategory) {
      throw new ApiError(400, "Không thể xóa danh mục đang có danh mục con!");
    }

    await categoryModel.findByIdAndDelete(id);
    await redis.del("categories:all");

    return {
      _id: category._id,
      name: category.name,
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(400, error.message || "Đã xảy ra lỗi khi xóa danh mục!");
  }
};

export {
  adminCreateCategoryService,
  adminGetCategoriesService,
  adminUpdateCategoryService,
  adminDeleteCategoryService,
};