
import instance from "../../utils/customizeAxios";

const adminGetRoomsApi = (params = {}) => {
  const URL_API = "admin/rooms";

  return instance.get(URL_API, { params });
};

const adminGetRoomDetailApi = (id = "") => {
  const URL_API = `admin/rooms/${id}`;

  return instance.get(URL_API);
};

const adminUpdateRoomStatusApi = (id = "", status = "") => {
  const URL_API = `admin/rooms/${id}/status`;
  const data = {
    status,
  };

  return instance.patch(URL_API, data);
};

const adminDeleteRoomApi = (id = "") => {
  const URL_API = `admin/rooms/${id}`;

  return instance.delete(URL_API);
};

export {
  adminGetRoomsApi,
  adminGetRoomDetailApi,
  adminUpdateRoomStatusApi,
  adminDeleteRoomApi,
};
