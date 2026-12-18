import instance from "../utils/customizeAxios";

const getRoomsApi = (categoryId = "", address = "", search = "") => {
  const URL_API = "rooms";
  const params = {
    categoryId,
    address,
    search,
  };

  return instance.get(URL_API, { params });
};

const createRoomApi = (data) => {
  const URL_API = "rooms";
  return instance.post(URL_API, data);
};

const updateRoomApi = (id = "", data = {}) => {
  const URL_API = `rooms/${id}`;
  return instance.put(URL_API, data);
};

const deleteRoomApi = (id = "") => {
  const URL_API = `rooms/${id}`;
  return instance.delete(URL_API);
};

export { getRoomsApi, createRoomApi, updateRoomApi, deleteRoomApi };
