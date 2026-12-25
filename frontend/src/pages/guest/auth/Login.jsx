import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useToast } from "../../../hooks/useToast";
import { useFormik } from "formik";
import Cookies from "js-cookie";
import { useInfo } from "../../../hooks/useInfo";
import { loginApi, oAuthGoogleApi } from "../../../apis/authApi";
import { loginValidation } from "../../../validations/authValidation";
import { GoogleLogin } from "@react-oauth/google";
import { Eye, EyeOff } from "lucide-react";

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
          Cookies.set(
            "user",
            JSON.stringify({
              name: data.user.userName,
              email: data.user.email,
              avatar: data.user.avatar,
            })
          );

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
        handleShowToast(error.message, "error");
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
        Cookies.set(
          "user",
          JSON.stringify({
            name: data.user.userName,
            email: data.user.email,
            avatar: data.user.avatar,
          })
        );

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
    <main className="relative overflow-hidden bg-zinc-50/50 py-14 sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-0 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(0,82,204,0.12)_0%,rgba(255,255,255,0)_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-0 h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.1)_0%,rgba(255,255,255,0)_70%)]"
      />

      <div className="relative mx-auto flex max-w-7xl justify-center px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md rounded-3xl border border-zinc-200/80 bg-white p-7 shadow-[0_18px_50px_rgba(0,0,0,0.05)] sm:p-9">
          <div className="mb-7 text-center">
            <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl">
              Đăng nhập
            </h1>
            <p className="mt-2 text-sm text-zinc-500">
              Đăng nhập để tiếp tục thao tác
            </p>
          </div>

          <div className="flex justify-center">
            {isGoogleLoading ? (
              <button
                type="button"
                disabled
                className="w-full cursor-not-allowed rounded-full border border-zinc-200 bg-zinc-50 py-2.5 text-sm font-medium text-zinc-500"
              >
                Đang tiếp tục với Google...
              </button>
            ) : (
              <GoogleLogin
                onSuccess={handleSuccess}
                onError={() => console.log("Login Failed")}
                shape="pill"
                width="360"
              />
            )}
          </div>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-zinc-200" />
            <span className="text-xs font-medium text-zinc-400">Hoặc bằng email</span>
            <div className="h-px flex-1 bg-zinc-200" />
          </div>

          <form onSubmit={formik.handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-zinc-700">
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
                className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus:border-rent-primary focus:bg-white focus:ring-2 focus:ring-rent-primary/15"
              />
              {formik.errors.email && formik.touched.email && (
                <p className="mt-1.5 text-xs font-medium text-rent-error">
                  {formik.errors.email}
                </p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="password" className="text-xs font-semibold text-zinc-700">
                  Mật khẩu
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-rent-primary transition hover:underline"
                >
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
                  className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 pl-3.5 pr-11 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus:border-rent-primary focus:bg-white focus:ring-2 focus:ring-rent-primary/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 cursor-pointer"
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiển thị mật khẩu"}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {formik.errors.password && formik.touched.password && (
                <p className="mt-1.5 text-xs font-medium text-rent-error">
                  {formik.errors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 h-11 w-full rounded-full bg-rent-primary text-sm font-semibold text-white shadow-xs transition hover:bg-rent-primary-hover disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {isLoading ? "Đang đăng nhập..." : "Đăng nhập"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-500">
            Bạn chưa có tài khoản?{" "}
            <Link
              to="/register"
              className="font-semibold text-rent-primary transition hover:underline"
            >
              Đăng ký ngay
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
};

export default Login;
