import instance from "../../utils/customizeAxios";

const updateProfileApi = async (formData = {}) => {
  const URL_API = `user/profile`;
  const data = formData;
  return instance.patch(URL_API, data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    }
  });

};

export {
  updateProfileApi,
};
//