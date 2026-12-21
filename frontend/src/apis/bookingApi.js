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

const getLandlordBookingsApi = () => {
  const URL_API = "bookings/landlord/me";

  return instance.get(URL_API);
};

const getLandlordBookingDetailApi = (id) => {
  const URL_API = `bookings/landlord/${id}`;

  return instance.get(URL_API);
};

const confirmBookingApi = (id) => {
  const URL_API = `bookings/landlord/${id}/confirm`;

  return instance.patch(URL_API);
};

const rejectBookingApi = (id) => {
  const URL_API = `bookings/landlord/${id}/reject`;

  return instance.patch(URL_API);
};

const completeBookingApi = (id) => {
  const URL_API = `bookings/landlord/${id}/complete`;

  return instance.patch(URL_API);
};

export {
  createBookingApi,
  getMyBookingsApi,
  getBookingDetailApi,
  cancelBookingApi,
  getLandlordBookingsApi,
  getLandlordBookingDetailApi,
  confirmBookingApi,
  rejectBookingApi,
  completeBookingApi,
};
