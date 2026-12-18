import instance from "../utils/customizeAxios";

const getMyNotificationsApi = (page = 1, limit = 10) => {
  const URL_API = "notifications";
  return instance.get(URL_API, {
    params: {
      page,
      limit,
    },
  });
};

const getUnreadNotificationCountApi = () => {
  const URL_API = "notifications/unread-count";
  return instance.get(URL_API);
};

const markNotificationAsReadApi = (notificationId = "") => {
  const URL_API = `notifications/${notificationId}/read`;
  return instance.patch(URL_API);
};

const markAllNotificationsAsReadApi = () => {
  const URL_API = "notifications/read-all";
  return instance.patch(URL_API);
};

const deleteNotificationApi = (notificationId = "") => {
  const URL_API = `notifications/${notificationId}`;
  return instance.delete(URL_API);
};

const deleteAllNotificationsApi = () => {
  const URL_API = "notifications";
  return instance.delete(URL_API);
};

export {
  getMyNotificationsApi,
  getUnreadNotificationCountApi,
  markNotificationAsReadApi,
  markAllNotificationsAsReadApi,
  deleteNotificationApi,
  deleteAllNotificationsApi,
};
