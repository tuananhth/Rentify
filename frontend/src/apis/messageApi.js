import instance from "../utils/customizeAxios";

const sendMessageApi = (chatId = "", content = "", images = []) => {
  const URL_API = `messages/chats/${chatId}/messages`;
  const data = {
    content,
    images,
  };

  return instance.post(URL_API, data);
};

const getMessagesApi = (chatId = "", page = 1, limit = 20) => {
  const URL_API = `messages/chats/${chatId}/messages`;
  return instance.get(URL_API, {
    params: {
      page,
      limit,
    },
  });
};

const markMessageAsReadApi = (messageId = "") => {
  const URL_API = `messages/messages/${messageId}/read`;
  return instance.patch(URL_API);
};

const markAllMessagesAsReadApi = (chatId = "") => {
  const URL_API = `messages/chats/${chatId}/messages/read-all`;
  return instance.patch(URL_API);
};

const editMessageApi = (messageId = "", content = "") => {
  const URL_API = `messages/messages/${messageId}`;
  const data = { content };

  return instance.patch(URL_API, data);
};

const recallMessageApi = (messageId = "") => {
  const URL_API = `messages/messages/${messageId}`;
  return instance.delete(URL_API);
};

export {
  sendMessageApi,
  getMessagesApi,
  markMessageAsReadApi,
  markAllMessagesAsReadApi,
  editMessageApi,
  recallMessageApi,
};
