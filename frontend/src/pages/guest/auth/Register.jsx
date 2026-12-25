import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useToast } from "../../../hooks/useToast";
import { useFormik } from "formik";
import { registerApi } from "../../../apis/authApi";
import { registerValidation } from "../../../validations/authValidation";
import { Eye, EyeOff } from "lucide-react";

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
              Tạo tài khoản
            </h1>
            <p className="mt-2 text-sm text-zinc-500">
              Đăng ký miễn phí để khám phá và đặt lịch xem phòng nhanh chóng
            </p>
          </div>

          <form onSubmit={formik.handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="userName" className="mb-1.5 block text-xs font-semibold text-zinc-700">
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
                className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus:border-rent-primary focus:bg-white focus:ring-2 focus:ring-rent-primary/15"
              />
              {formik.errors.userName && formik.touched.userName && (
                <p className="mt-1.5 text-xs font-medium text-rent-error">
                  {formik.errors.userName}
                </p>
              )}
            </div>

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
              <label htmlFor="password" className="mb-1.5 block text-xs font-semibold text-zinc-700">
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

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block text-xs font-semibold text-zinc-700"
              >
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
                  className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 pl-3.5 pr-11 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus:border-rent-primary focus:bg-white focus:ring-2 focus:ring-rent-primary/15"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 cursor-pointer"
                  aria-label={showConfirmPassword ? "Ẩn mật khẩu" : "Hiển thị mật khẩu"}
                >
                  {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {formik.errors.confirmPassword && formik.touched.confirmPassword && (
                <p className="mt-1.5 text-xs font-medium text-rent-error">
                  {formik.errors.confirmPassword}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 h-11 w-full rounded-full bg-rent-primary text-sm font-semibold text-white shadow-xs transition hover:bg-rent-primary-hover disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {isLoading ? "Đang đăng ký..." : "Đăng ký"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-500">
            Bạn đã có tài khoản?{" "}
            <Link
              to="/login"
              className="font-semibold text-rent-primary transition hover:underline"
            >
              Đăng nhập
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
};

export default Register;
