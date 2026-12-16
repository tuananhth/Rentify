import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useToast } from "../../../hooks/useToast";
import { useFormik } from "formik";
import Cookies from "js-cookie";
import { useInfo } from "../../../hooks/useInfo";
import { loginApi, oAuthGoogleApi } from "../../../apis/clients/authApi";
import { loginValidation } from "../../../validations/authValidation";
import MainContainer from "../../../components/layouts/guest/MainContainer";
import { GoogleLogin } from "@react-oauth/google";

const Login = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigation = useNavigate();
  const { handleShowToast } = useToast();
  const { setInfo } = useInfo();

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: loginValidation,
    onSubmit: async (values) => {
      setIsLoading(true);
      try {
        const { email, password } = values;
        const res = await loginApi(email, password);

        if (res.success) {
          const data = res.data;
          Cookies.set("accessToken", data.accessToken);
          Cookies.set("refreshToken", data.refreshToken);
          Cookies.set("user", JSON.stringify({
            name: data.user.userName,
            email: data.user.email,
            avatar: data.user.avatar,
          }));

          setInfo(data.user);
          if (data.user.role === "admin") {
            navigation("/admin/dashboard");
          } else if (data.user.role) {
            navigation("/");
          }
          handleShowToast(res.message, "success");
          formik.resetForm();
        } else {
          handleShowToast(res.message, "error");
        }
      } catch (error) {
        console.error(error);
        handleShowToast(error.message,"error");
      } finally {
        setIsLoading(false);
      }
    },
  });

  const handleSuccess = async (credentialResponse) => {
    setIsGoogleLoading(true);
    setIsLoading(true);
    const token = credentialResponse.credential;
    try {
      const res = await oAuthGoogleApi(token);
      if (res.success) {
        const data = res.data;
        Cookies.set("accessToken", data.accessToken);
        Cookies.set("refreshToken", data.refreshToken);
        Cookies.set("user", JSON.stringify({
          name: data.user.userName,
          email: data.user.email,
          avatar: data.user.avatar,
        }));

        setInfo(data.user);
        if (data.user.role === "admin") {
          navigation("/admin/dashboard");
        } else {
          navigation("/");
        }
        handleShowToast(res.message, "success");
      } else {
        handleShowToast(res.message, "error");
      }
    } catch (error) {
      console.error(error);
      handleShowToast(error.message, "error");
    } finally {
      setIsLoading(false);
      setIsGoogleLoading(false);
    }
  };

  return (
    <MainContainer>
      <div className="flex items-center justify-center bg-rent-surface px-4 py-16">
        <form onSubmit={formik.handleSubmit}
          className="w-full max-w-md">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-rent-text">
              Đăng Nhập
            </h1>
            <p className="mt-2 text-sm text-rent-text-secondary">
              Đăng nhập để tiếp tục sử dụng hệ thống
            </p>
          </div>

          {isGoogleLoading ? (
            <button
              type="button"
              disabled
              className="w-full rounded-md bg-gray-100 py-2.5 text-sm font-medium text-gray-500 cursor-not-allowed"
            >
              Đang tiếp tục với Google...
            </button>
          ) : (
            <GoogleLogin
              onSuccess={handleSuccess}
              onError={() => console.log("Login Failed")}
            />
          )}

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-gray-300"></div>
            <span className="text-sm text-rent-text-secondary">
              Hoặc
            </span>
            <div className="h-px flex-1 bg-gray-300"></div>
          </div>

          <div className="mt-5">
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-rent-text">Email</label>
            <input
              id="email" type="email" name="email" placeholder="mail@site.com"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.email}
              className="login-input w-full bg-transparent px-3 py-2.5 text-sm text-rent-text"
            />

            {formik.errors.email && formik.touched.email && (
              <p className="mt-1 text-xs text-rent-error">
                {formik.errors.email}
              </p>
            )}
          </div>

          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="password" className="text-sm font-medium text-rent-text">Mật khẩu</label>
              <Link to="/forgot-password"
                className="text-xs text-rent-primary hover:underline">
                Quên mật khẩu?
              </Link>
            </div>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Nhập mật khẩu"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.password}
                className="login-input w-full bg-transparent px-3 py-2.5 pr-11 text-sm text-rent-text"
              />

              <button type="button" onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-rent-text-secondary transition hover:text-rent-text"
                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiển thị mật khẩu"}>
                {showPassword ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.8}
                    stroke="currentColor"
                    className="size-5">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3.98 8.22C2.76 9.6 2 11 2 12s.76 2.4 1.98 3.78C5.84 17.87 8.67 20 12 20c1.61 0 3.13-.54 4.48-1.38M9.88 9.88a3 3 0 0 0 4.24 4.24M6.61 6.61C8.16 5.59 10 5 12 5c3.33 0 6.16 2.13 8.02 4.22C21.24 10.6 22 12 22 12c0 .69-.35 1.55-.98 2.45M3 3l18 18"
                    />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.8}
                    stroke="currentColor"
                    className="size-5">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.04 12.32a1 1 0 0 1 0-.64C3.42 8.2 7.23 5 12 5s8.58 3.2 9.96 6.68a1 1 0 0 1 0 .64C20.58 15.8 16.77 19 12 19s-8.58-3.2-9.96-6.68Z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
                    />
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

          <button type="submit" disabled={isLoading}
            className="mt-6 w-full rounded-md bg-rent-primary py-2.5 text-sm font-semibold text-white transition hover:bg-rent-primary-hover disabled:cursor-not-allowed disabled:opacity-60">
            {isLoading ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>

          <div className="mt-6 text-center text-sm text-rent-text-secondary">
            Bạn chưa có tài khoản?
            <Link to="/register"
              className="ml-1 font-semibold text-rent-primary hover:underline">
              Đăng ký ngay
            </Link>
          </div>
        </form>
      </div>
    </MainContainer>
  );
};

export default Login