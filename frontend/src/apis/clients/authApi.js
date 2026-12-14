import instance from "../../utils/customizeAxios";

const registerApi = (userName = '', email = '', password = '') => {
  const URL_API = "auth/register";
  const data = {
    userName,
    email,
    password,
  };

  return instance.post(URL_API, data);
};

const loginApi = (email = '', password = '') => {
  const URL_API = "auth/login";
  const data = {
    email,
    password,
  };

  return instance.post(URL_API, data);
};

const authUserApi = () => {
  const URL_API = "auth/me";

  return instance.get(URL_API);
};

const logoutApi = () => {
  const URL_API = "auth/logout";

  return instance.post(URL_API);
};

const oAuthGoogleApi = (token = '') => {
  const URL_API = "auth/google";
  const data = {
    token,
  };

  return instance.post(URL_API, data);
};

const refreshTokenApi = (refreshToken = '') => {
  const URL_API = "auth/refreshtoken";
  const data = {
    refreshtoken: refreshToken,
  };

  return instance.post(URL_API, data);
};

const forgotPasswordApi = (email = '') => {
  const URL_API = "auth/forgot-password";
  const data = {
    email,
  };

  return instance.post(URL_API, data);
};

const verificationForgotPasswordApi = (token = '') => {
  const URL_API = `auth/forgot-password/${token}`;

  return instance.post(URL_API);
};

const changePasswordApi = (oldPassword = '', newPassword = '') => {
  const URL_API = "auth/change-password";
  const data = {
    oldPassword,
    newPassword,
  };

  return instance.patch(URL_API, data);
};

const resetPasswordApi = (token = '', newPassword = '') => {
  const URL_API = "auth/reset-password";
  const data = {
    token,
    newPassword,
  };

  return instance.patch(URL_API, data);
};

export {
  registerApi,
  loginApi,
  authUserApi,
  logoutApi,
  oAuthGoogleApi,
  refreshTokenApi,
  forgotPasswordApi,
  verificationForgotPasswordApi,
  changePasswordApi,
  resetPasswordApi,
};