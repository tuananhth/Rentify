import Joi from "joi";
import ApiError from "../utils/ApiError.js";

const parseJsonArrayField = (val) => {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : [val];
    } catch {
      return val ? [val] : [];
    }
  }
  return undefined;
};

const createRoomValidation = async (req, res, next) => {
  try {
    if (req.body.utilities !== undefined) {
      req.body.utilities = parseJsonArrayField(req.body.utilities);
    }

    const schema = Joi.object({
      title: Joi.string().min(5).max(150).required().trim().messages({
        "string.base": "title phải là một chuỗi văn bản.",
        "string.empty": "title không được để trống.",
        "any.required": "title là trường bắt buộc.",
        "string.min": "title phải có ít nhất {#limit} ký tự.",
        "string.max": "title không được quá {#limit} ký tự.",
      }),
      description: Joi.string().max(2000).required().trim().messages({
        "string.base": "description phải là một chuỗi văn bản.",
        "string.empty": "description không được để trống.",
        "any.required": "description là trường bắt buộc.",
        "string.max": "description không được quá {#limit} ký tự.",
      }),
      categoryId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required().messages({
        "string.base": "categoryId phải là một chuỗi.",
        "string.empty": "categoryId không được để trống.",
        "any.required": "categoryId là trường bắt buộc.",
        "string.pattern.base": "categoryId không hợp lệ.",
      }),
      price: Joi.number().min(0).required().messages({
        "number.base": "price phải là một số.",
        "any.required": "price là trường bắt buộc.",
        "number.min": "price không được nhỏ hơn {#limit}.",
      }),
      area: Joi.number().min(1).required().messages({
        "number.base": "area phải là một số.",
        "any.required": "area là trường bắt buộc.",
        "number.min": "area phải lớn hơn 0.",
      }),
      address: Joi.string().required().trim().messages({
        "string.base": "address phải là một chuỗi văn bản.",
        "string.empty": "address không được để trống.",
        "any.required": "address là trường bắt buộc.",
      }),
      utilities: Joi.array().items(Joi.string().trim()).optional(),
    });
    const validated = await schema.validateAsync(req.body, { abortEarly: false });
    req.body = validated;
    next();
  } catch (error) {
    const errorMessage = error.details ? error.details.map(detail => detail.message).join(", ") : error.message;
    next(new ApiError(400, errorMessage));
  }
};

const updateRoomValidation = async (req, res, next) => {
  try {
    if (req.body.utilities !== undefined) {
      req.body.utilities = parseJsonArrayField(req.body.utilities);
    }
    if (req.body.existingImages !== undefined) {
      req.body.existingImages = parseJsonArrayField(req.body.existingImages);
    }

    const schema = Joi.object({
      title: Joi.string().min(5).max(150).trim().messages({
        "string.base": "title phải là một chuỗi văn bản.",
        "string.empty": "title không được để trống.",
        "string.min": "title phải có ít nhất {#limit} ký tự.",
        "string.max": "title không được quá {#limit} ký tự.",
      }),
      description: Joi.string().max(2000).trim().messages({
        "string.base": "description phải là một chuỗi văn bản.",
        "string.empty": "description không được để trống.",
        "string.max": "description không được quá {#limit} ký tự.",
      }),
      categoryId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).messages({
        "string.base": "categoryId phải là một chuỗi.",
        "string.pattern.base": "categoryId không hợp lệ.",
      }),
      price: Joi.number().min(0).messages({
        "number.base": "price phải là một số.",
        "number.min": "price không được nhỏ hơn {#limit}.",
      }),
      area: Joi.number().min(1).messages({
        "number.base": "area phải là một số.",
        "number.min": "area phải lớn hơn 0.",
      }),
      address: Joi.string().trim().messages({
        "string.base": "address phải là một chuỗi văn bản.",
        "string.empty": "address không được để trống.",
      }),
      utilities: Joi.array().items(Joi.string().trim()).optional(),
      existingImages: Joi.array().items(Joi.string().trim()).optional(),
      status: Joi.string().valid("available", "reserved", "rented", "hidden").optional(),
    }).min(1).messages({
      "object.min": "Vui lòng cung cấp ít nhất một trường cần cập nhật.",
    });
    const validated = await schema.validateAsync(req.body, { abortEarly: false });
    req.body = validated;
    next();
  } catch (error) {
    const errorMessage = error.details ? error.details.map(detail => detail.message).join(", ") : error.message;
    next(new ApiError(400, errorMessage));
  }
};

export {
  createRoomValidation,
  updateRoomValidation,
};
