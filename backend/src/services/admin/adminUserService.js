import userModel from "../../models/userModel.js";

export const adminGetUsersService = async (query) => {
  try {
    const { search, role, page = 1, limit = 10 } = query;
    const filter = { isDelete: null };

    if (role) {
      filter.role = role;
    }

    if (search) {
      filter.$or = [
        { userName: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const currentPage = Math.max(1, Number(page));
    const currentLimit = Math.min(50, Math.max(1, Number(limit)));
    const skip = (currentPage - 1) * currentLimit;

    const users = await userModel.find(filter)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(currentLimit);

    const totalUsers = await userModel.find(filter).countDocuments();

    return {
      users,
      pagination: {
        page: currentPage,
        limit: currentLimit,
        total: totalUsers,
        totalPages: Math.ceil(totalUsers / currentLimit),
      },
    };
  } catch (error) {
    throw error;
  }
};

export const adminGetUserDetailService = async (userId) => {
  try {
    const user = await userModel.findOne({
      _id: userId,
      isDelete: null,
    }).select("-password");

    if (!user) {
      throw new Error("Không tìm thấy người dùng");
    }

    return user;
  } catch (error) {
    throw error;
  }
};

export const adminDeleteUserService = async (userId) => {
  try {
    const user = await userModel.findOne({
      _id: userId,
      isDelete: null,
    });

    if (!user) {
      throw new Error("Không tìm thấy người dùng");
    }

    user.isDelete = new Date();
    await user.save();

    return user;
  } catch (error) {
    throw error;
  }
};
//