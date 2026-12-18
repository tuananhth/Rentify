import instance from "../utils/customizeAxios";

const startChatApi = (receiverId = "", roomId = null) => {
  const URL_API = "chats";
  const data = {
    receiverId,
    roomId,
  };

  return instance.post(URL_API, data);
};

const getMyChatsApi = () => {
  const URL_API = "chats";
  return instance.get(URL_API);
};

const getChatDetailApi = (chatId = "") => {
  const URL_API = `chats/${chatId}`;
  return instance.get(URL_API);
};

export { startChatApi, getMyChatsApi, getChatDetailApi };
