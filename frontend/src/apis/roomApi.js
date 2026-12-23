import instance from "../utils/customizeAxios";

const getRoomsApi = (paramsOrCategoryId = "", address = "", search = "") => {
  const URL_API = "rooms";
  const params =
    paramsOrCategoryId && typeof paramsOrCategoryId === "object"
      ? paramsOrCategoryId
      : {
          categoryId: paramsOrCategoryId,
          address,
          search,
        };

  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== "")
  );

  return instance.get(URL_API, { params: cleanParams });
};

const getMyRoomsApi = () => {
  const URL_API = "rooms/landlord/me";
  return instance.get(URL_API);
};

const getRoomDetailApi = (id = "") => {
  const URL_API = `rooms/${id}`;
  return instance.get(URL_API);
};

const createRoomApi = (data) => {
  const URL_API = "rooms";
  const config =
    data instanceof FormData
      ? { headers: { "Content-Type": "multipart/form-data" } }
      : undefined;
  return instance.post(URL_API, data, config);
};

const updateRoomApi = (id = "", data = {}) => {
  const URL_API = `rooms/${id}`;
  const config =
    data instanceof FormData
      ? { headers: { "Content-Type": "multipart/form-data" } }
      : undefined;
  return instance.put(URL_API, data, config);
};

const deleteRoomApi = (id = "") => {
  const URL_API = `rooms/${id}`;
  return instance.delete(URL_API);
};

export {
  getRoomsApi,
  getMyRoomsApi,
  getRoomDetailApi,
  createRoomApi,
  updateRoomApi,
  deleteRoomApi,
};
