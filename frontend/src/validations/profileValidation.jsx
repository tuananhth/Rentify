import * as Yup from "yup";

const updateProfileValidation = Yup.object({
  userName: Yup.string().trim().required("Họ tên phải từ 3 đến 50 ký tự.").min(3, "Họ tên phải từ 3 đến 50 ký tự.").max(50, "Họ tên phải từ 3 đến 50 ký tự."),
  phone: Yup.string().trim().test("is-valid-phone","Số điện thoại phải gồm đúng 10 chữ số.",(value) => !value || /^[0-9]{10}$/.test(value)),
});

export { updateProfileValidation };