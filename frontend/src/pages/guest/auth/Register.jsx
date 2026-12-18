import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useToast } from "../../../hooks/useToast";
import { useFormik } from "formik";
import { registerApi } from "../../../apis/authApi";
import { registerValidation } from "../../../validations/authValidation";
import MainContainer from "../../../components/layouts/guest/MainContainer";

const Register = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();
  const { handleShowToast } = useToast();

  const formik = useFormik({
    initialValues: {
      userName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    validationSchema: registerValidation,
    onSubmit: async (values) => {
      setIsLoading(true);

      try {
        const { userName, email, password } = values;
        const res = await registerApi(userName, email, password);

        if (res.success) {
          navigate("/login");
          handleShowToast(res.message, "success");
          formik.resetForm();
        } else {
          handleShowToast(res.message, "error");
        }
      } catch (error) {
        console.error(error);
        handleShowToast(error.response?.data?.message || error.message, "error");
      } finally {
        setIsLoading(false);
      }
    },
  });

  return (
    <MainContainer>
      <div className="flex items-center justify-center bg-rent-surface px-4 py-12">
        <form onSubmit={formik.handleSubmit} className="w-full max-w-md">
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-bold text-rent-text">Đăng Ký</h1>
            <p className="mt-2 text-sm text-rent-text-secondary">
              Đăng ký để trải nghiệm hệ thống
            </p>
          </div>

          <div className="mt-5">
            <label htmlFor="userName" className="mb-2 block text-sm font-medium text-rent-text">
              Họ và tên
            </label>
            <input
              id="userName"
              type="text"
              name="userName"
              placeholder="Nhập họ và tên"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.userName}
              className="w-full rounded-md border border-rent-border bg-transparent px-3 py-2.5 text-sm text-rent-text outline-none transition focus:border-rent-primary focus:ring-1 focus:ring-rent-primary"
            />
            {formik.errors.userName && formik.touched.userName && (
              <p className="mt-1 text-xs text-rent-error">
                {formik.errors.userName}
              </p>
            )}
          </div>

          <div className="mt-5">
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-rent-text">
              Email
            </label>
            <input
              id="email"
              type="email"
              name="email"
              placeholder="mail@site.com"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.email}
              className="w-full rounded-md border border-rent-border bg-transparent px-3 py-2.5 text-sm text-rent-text outline-none transition focus:border-rent-primary focus:ring-1 focus:ring-rent-primary"
            />
            {formik.errors.email && formik.touched.email && (
              <p className="mt-1 text-xs text-rent-error">
                {formik.errors.email}
              </p>
            )}
          </div>

          <div className="mt-5">
            <label htmlFor="password" className="mb-2 block text-sm font-medium text-rent-text">
              Mật khẩu
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Nhập mật khẩu"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.password}
                className="w-full rounded-md border border-rent-border bg-transparent px-3 py-2.5 pr-10 text-sm text-rent-text outline-none transition focus:border-rent-primary focus:ring-1 focus:ring-rent-primary"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-rent-text-secondary hover:text-rent-text"
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12c1.284 3.85 4.922 6.75 10.066 6.75 1.48 0 2.886-.302 4.165-.847M6.228 6.228A10.45 10.45 0 0 1 12 5.25c5.144 0 8.782 2.9 10.066 6.75a10.523 10.523 0 0 1-4.293 5.378M6.228 6.228 3 3m3.228 3.228 3.516 3.516m5.512 5.512L21 21m-5.744-5.744a3.75 3.75 0 0 1-5.512-5.512" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  </svg>
                )}
              </button>
            </div>
            {formik.errors.password && formik.touched.password && (
              <p className="mt-1 text-xs text-rent-error">
                {formik.errors.password}
              </p>
            )}
          </div>

          <div className="mt-5">
            <label htmlFor="confirmPassword" className="mb-2 block text-sm font-medium text-rent-text">
              Xác nhận mật khẩu
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Nhập lại mật khẩu"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.confirmPassword}
                className="w-full rounded-md border border-rent-border bg-transparent px-3 py-2.5 pr-10 text-sm text-rent-text outline-none transition focus:border-rent-primary focus:ring-1 focus:ring-rent-primary"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-rent-text-secondary hover:text-rent-text"
              >
                {showConfirmPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12c1.284 3.85 4.922 6.75 10.066 6.75 1.48 0 2.886-.302 4.165-.847M6.228 6.228A10.45 10.45 0 0 1 12 5.25c5.144 0 8.782 2.9 10.066 6.75a10.523 10.523 0 0 1-4.293 5.378M6.228 6.228 3 3m3.228 3.228 3.516 3.516m5.512 5.512L21 21m-5.744-5.744a3.75 3.75 0 0 1-5.512-5.512" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  </svg>
                )}
              </button>
            </div>
            {formik.errors.confirmPassword && formik.touched.confirmPassword && (
              <p className="mt-1 text-xs text-rent-error">
                {formik.errors.confirmPassword}
              </p>
            )}
          </div>

          <button type="submit" disabled={isLoading} className="mt-6 w-full rounded-md bg-rent-primary py-2.5 text-sm font-semibold
          text-white transition hover:bg-rent-primary-hover disabled:cursor-not-allowed disabled:opacity-60">
            {isLoading ? "Đang đăng ký..." : "Đăng ký"}
          </button>

          <div className="mt-6 text-center text-sm text-rent-text-secondary">
            Bạn đã có tài khoản?
            <Link to="/login" className="ml-1 font-semibold text-rent-primary hover:underline">
              Đăng nhập
            </Link>
          </div>
        </form>
      </div>
    </MainContainer>
  );
};

export default Register