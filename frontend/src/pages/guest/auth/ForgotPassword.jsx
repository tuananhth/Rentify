import { useState } from "react";
import { Link } from "react-router-dom";
import { useFormik } from "formik";
import { ArrowLeft, MailCheck } from "lucide-react";
import { useToast } from "../../../hooks/useToast";
import { forgotPasswordApi } from "../../../apis/authApi";
import { forgotPasswordValidation } from "../../../validations/authValidation";

const ForgotPassword = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [sentEmail, setSentEmail] = useState("");
  const { handleShowToast } = useToast();

  const formik = useFormik({
    initialValues: {
      email: "",
    },
    validationSchema: forgotPasswordValidation,
    onSubmit: async (values) => {
      setIsLoading(true);
      try {
        const email = values.email.trim();
        const res = await forgotPasswordApi(email);
        if (res.success) {
          setSentEmail(email);
          handleShowToast(res.message || "Đã gửi email đặt lại mật khẩu!", "success");
          formik.resetForm();
        } else {
          handleShowToast(res.message || "Gửi yêu cầu thất bại!", "error");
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
          {sentEmail ? (
            <div className="text-center">
              <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-blue-50 text-rent-primary">
                <MailCheck className="size-7" />
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl">
                Kiểm tra email của bạn
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-zinc-500">
                Chúng tôi đã gửi liên kết đặt lại mật khẩu đến{" "}
                <span className="font-semibold text-zinc-900">{sentEmail}</span>.
                Liên kết có hiệu lực trong <span className="font-semibold text-zinc-900">5 phút</span>.
              </p>
              <p className="mt-2 text-xs text-zinc-400">
                Không thấy email? Vui lòng kiểm tra thư mục Spam hoặc Thư rác.
              </p>

              <div className="mt-7 space-y-3">
                <Link
                  to="/login"
                  className="flex h-11 w-full items-center justify-center rounded-full bg-rent-primary text-sm font-semibold text-white shadow-xs transition hover:bg-rent-primary-hover"
                >
                  Quay lại đăng nhập
                </Link>
                <button
                  type="button"
                  onClick={() => setSentEmail("")}
                  className="h-11 w-full cursor-pointer rounded-full border border-zinc-200 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
                >
                  Nhập email khác
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-7 text-center">
                <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl">
                  Quên mật khẩu?
                </h1>
                <p className="mt-2 text-sm text-zinc-500">
                  Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu
                </p>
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

                <button
                  type="submit"
                  disabled={isLoading}
                  className="mt-2 h-11 w-full cursor-pointer rounded-full bg-rent-primary text-sm font-semibold text-white shadow-xs transition hover:bg-rent-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? "Đang gửi..." : "Gửi yêu cầu"}
                </button>
              </form>

              <div className="mt-6 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-rent-primary transition hover:underline"
                >
                  <ArrowLeft className="size-4" />
                  Quay lại đăng nhập
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
};

export default ForgotPassword;
