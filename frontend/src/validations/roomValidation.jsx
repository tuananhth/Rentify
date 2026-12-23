import * as Yup from "yup";

const createRoomValidation = Yup.object({
  title: Yup.string()
    .trim()
    .required("Tiêu đề không được để trống.")
    .min(5, "Tiêu đề phải có ít nhất 5 ký tự.")
    .max(150, "Tiêu đề không được quá 150 ký tự."),
  categoryId: Yup.string().trim().required("Vui lòng chọn danh mục."),
  price: Yup.number()
    .typeError("Giá thuê phải là một số.")
    .required("Giá thuê không được để trống.")
    .min(0, "Giá thuê không được nhỏ hơn 0."),
  area: Yup.number()
    .typeError("Diện tích phải là một số.")
    .required("Diện tích không được để trống.")
    .min(1, "Diện tích phải lớn hơn 0."),
  address: Yup.string().trim().required("Địa chỉ không được để trống."),
  description: Yup.string()
    .trim()
    .required("Mô tả không được để trống.")
    .max(2000, "Mô tả không được quá 2000 ký tự."),
});

export { createRoomValidation };
