import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useFormik } from "formik";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import { useToast } from "../../../hooks/useToast";
import {
  resetPasswordApi,
  verificationForgotPasswordApi,
} from "../../../apis/authApi";
import { resetPasswordValidation } from "../../../validations/authValidation";

const ResetPassword = () => {
  const { token } = useParams();
  const { handleShowToast } = useToast();

  const [status, setStatus] = useState("verifying"); // verifying | valid | invalid | success
  const [errorMessage, setErrorMessage] = useState("");
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    let active = true;

    const verifyToken = async () => {
      if (!token) {
        if (active) {
          setStatus("invalid");
          setErrorMessage("Liên kết đặt lại mật khẩu không hợp lệ.");
        }
        return;
      }

      setStatus("verifying");
      try {
        const res = await verificationForgotPasswordApi(token);
        if (!active) return;

        if (res.success) {
          setVerifiedEmail(res.data?.email || "");
          setStatus("valid");
        } else {
          setStatus("invalid");
          setErrorMessage(
            res.message || "Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn."
          );
        }
      } catch (error) {
        if (!active) return;
        setStatus("invalid");
        setErrorMessage(
          error.response?.data?.message ||
            error.message ||
            "Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn."
        );
      }
    };

    verifyToken();
    return () => {
      active = false;
    };
  }, [token]);

  const formik = useFormik({
    initialValues: {
      newPassword: "",
      confirmPassword: "",
    },
    validationSchema: resetPasswordValidation,
    onSubmit: async (values) => {
      setIsSubmitting(true);
      try {
        const res = await resetPasswordApi(token, values.newPassword);
        if (res.success) {
          setStatus("success");
          handleShowToast(res.message || "Đặt lại mật khẩu thành công!", "success");
          formik.resetForm();
        } else {
          handleShowToast(res.message || "Đặt lại mật khẩu thất bại!", "error");
        }
      } catch (error) {
        console.error(error);
        handleShowToast(error.response?.data?.message || error.message, "error");
      } finally {
        setIsSubmitting(false);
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
          {status === "verifying" && (
            <div className="py-6 text-center">
              <Loader2 className="mx-auto mb-4 size-10 animate-spin text-rent-primary" />
              <h1 className="text-xl font-bold text-zinc-950">
                Đang xác minh liên kết...
              </h1>
              <p className="mt-2 text-sm text-zinc-500">
                Vui lòng chờ trong giây lát
              </p>
            </div>
          )}

          {status === "invalid" && (
            <div className="text-center">
              <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-red-50 text-rent-error">
                <AlertCircle className="size-7" />
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl">
                Liên kết không hợp lệ
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-zinc-500">
                {errorMessage}
              </p>

              <div className="mt-7 space-y-3">
                <Link
                  to="/forgot-password"
                  className="flex h-11 w-full items-center justify-center rounded-full bg-rent-primary text-sm font-semibold text-white shadow-xs transition hover:bg-rent-primary-hover"
                >
                  Yêu cầu liên kết mới
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-1.5 pt-1 text-sm font-semibold text-zinc-600 transition hover:text-zinc-900"
                >
                  <ArrowLeft className="size-4" />
                  Quay lại đăng nhập
                </Link>
              </div>
            </div>
          )}

          {status === "success" && (
            <div className="text-center">
              <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="size-7" />
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl">
                Đặt lại mật khẩu thành công
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-zinc-500">
                Mật khẩu của bạn đã được cập nhật. Bạn có thể đăng nhập bằng mật khẩu mới ngay bây giờ.
              </p>

              <div className="mt-7">
                <Link
                  to="/login"
                  className="flex h-11 w-full items-center justify-center rounded-full bg-rent-primary text-sm font-semibold text-white shadow-xs transition hover:bg-rent-primary-hover"
                >
                  Đăng nhập ngay
                </Link>
              </div>
            </div>
          )}

          {status === "valid" && (
            <>
              <div className="mb-7 text-center">
                <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl">
                  Đặt lại mật khẩu
                </h1>
                <p className="mt-2 text-sm text-zinc-500">
                  {verifiedEmail ? (
                    <>
                      Nhập mật khẩu mới cho tài khoản{" "}
                      <span className="font-semibold text-zinc-900">
                        {verifiedEmail}
                      </span>
                    </>
                  ) : (
                    "Nhập mật khẩu mới cho tài khoản của bạn"
                  )}
                </p>
              </div>

              <form onSubmit={formik.handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="newPassword"
                    className="mb-1.5 block text-xs font-semibold text-zinc-700"
                  >
                    Mật khẩu mới
                  </label>
                  <div className="relative">
                    <input
                      id="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      name="newPassword"
                      placeholder="Tối thiểu 8 ký tự"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.newPassword}
                      className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 pl-3.5 pr-11 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus:border-rent-primary focus:bg-white focus:ring-2 focus:ring-rent-primary/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
                      aria-label={showNewPassword ? "Ẩn mật khẩu" : "Hiển thị mật khẩu"}
                    >
                      {showNewPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                  {formik.errors.newPassword && formik.touched.newPassword && (
                    <p className="mt-1.5 text-xs font-medium text-rent-error">
                      {formik.errors.newPassword}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-1.5 block text-xs font-semibold text-zinc-700"
                  >
                    Xác nhận mật khẩu mới
                  </label>
                  <div className="relative">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      placeholder="Nhập lại mật khẩu mới"
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.confirmPassword}
                      className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/70 pl-3.5 pr-11 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus:border-rent-primary focus:bg-white focus:ring-2 focus:ring-rent-primary/15"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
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
                  disabled={isSubmitting}
                  className="mt-2 h-11 w-full cursor-pointer rounded-full bg-rent-primary text-sm font-semibold text-white shadow-xs transition hover:bg-rent-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? "Đang cập nhật..." : "Đặt lại mật khẩu"}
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

export default ResetPassword;