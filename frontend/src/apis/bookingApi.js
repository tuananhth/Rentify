import instance from "../utils/customizeAxios";

const createBookingApi = (roomId, bookingDate, bookingTime, note = "") => {
  const URL_API = "bookings";
  const data = {
    roomId,
    bookingDate,
    bookingTime,
    note,
  };

  return instance.post(URL_API, data);
};

const getMyBookingsApi = (params = {}) => {
  const URL_API = "bookings/me";

  return instance.get(URL_API, { params });
};

const getBookingDetailApi = (id) => {
  const URL_API = `bookings/${id}`;

  return instance.get(URL_API);
};

const cancelBookingApi = (id) => {
  const URL_API = `bookings/${id}/cancel`;

  return instance.patch(URL_API);
};

const getHostBookingsApi = () => {
  const URL_API = "bookings/host/me";

  return instance.get(URL_API);
};

const getHostBookingDetailApi = (id) => {
  const URL_API = `bookings/host/${id}`;

  return instance.get(URL_API);
};

const confirmBookingApi = (id) => {
  const URL_API = `bookings/host/${id}/confirm`;

  return instance.patch(URL_API);
};

const rejectBookingApi = (id) => {
  const URL_API = `bookings/host/${id}/reject`;

  return instance.patch(URL_API);
};

const completeBookingApi = (id) => {
  const URL_API = `bookings/host/${id}/complete`;

  return instance.patch(URL_API);
};

export {
  createBookingApi,
  getMyBookingsApi,
  getBookingDetailApi,
  cancelBookingApi,
  getHostBookingsApi,
  getHostBookingDetailApi,
  confirmBookingApi,
  rejectBookingApi,
  completeBookingApi,
};
