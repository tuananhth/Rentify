import { useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "../../../hooks/useToast";
import { forgotPasswordApi } from "../../../apis/authApi";
import MainContainer from "../../../components/layouts/guest/MainContainer";

const ForgotPassword = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { handleShowToast } = useToast();

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    const email = e.target.email.value.trim();
    if (!email) return handleShowToast("Vui lòng nhập email", "error");
    setIsLoading(true);

    try {
      const res = await forgotPasswordApi(email);
      if (res.success) {
        handleShowToast(res.message, "success");
        e.target.reset();
      } else {
        handleShowToast(res.message, "error");
      }
    } catch (error) {
      console.error(error);
      handleShowToast(error.response?.data?.message || error.message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <MainContainer>
      <div className="flex items-center justify-center bg-rent-surface px-4 py-16">
        <form onSubmit={handleForgotPassword} className="w-full max-w-md">
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-bold text-rent-text">
              Quên mật khẩu?
            </h1>
            <p className="mt-2 text-sm text-rent-text-secondary">
              Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu
            </p>
          </div>

          <div className="mt-5">
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-rent-text">
              Email
            </label>

            <input
              id="email"
              type="email"
              name="email"
              placeholder="mail@site.com"
              className="login-input w-full bg-transparent px-3 py-2.5 text-sm text-rent-text"
            />
          </div>

          <button type="submit" disabled={isLoading}  className="mt-6 w-full rounded-md bg-rent-primary py-2.5 text-sm font-semibold text-white transition 
            hover:bg-rent-primary-hover disabled:cursor-not-allowed disabled:opacity-60">
            {isLoading ? "Đang gửi..." : "Gửi yêu cầu"}
          </button>

          <div className="mt-6 text-center text-sm text-rent-text-secondary">
            Bạn đã nhớ mật khẩu?
            <Link
              to="/login"
              className="ml-1 font-semibold text-rent-primary hover:underline">
              Đăng nhập ngay
            </Link>
          </div>
        </form>
      </div>
    </MainContainer>
  );
};

export default ForgotPassword