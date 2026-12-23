import { createContext, useEffect, useState } from "react";
import { authUserApi } from "../apis/authApi";
import SplashLoading from "../components/common/SplashLoading";
import Cookies from "js-cookie";
import { socket } from "../utils/socket";

const InfoContext = createContext();

const InfoProvider = ({ children }) => {
  const [info, setInfo] = useState({});
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [loading, setLoading] = useState(() => Boolean(Cookies.get("accessToken")));

  useEffect(() => {
    const clearSession = () => {
      Cookies.remove("accessToken");
      Cookies.remove("refreshToken");
      Cookies.remove("user");
      setInfo({});
    };

    const handleGetInfo = async () => {
      try {
        const res = await authUserApi();
        if (res.success) {
          setInfo(res.data);
          if (res.data?._id) {
            socket.emit("setUserOnline", res.data._id);
          }
        } else {
          clearSession();
          window.location.href = "/login";
          return;
        }
      } catch (error) {
        console.log(error);
        // Xóa token lỗi/không hợp lệ (400, 500...) để tránh F5 gọi lại mãi
        clearSession();
      } finally {
        setLoading(false);
      }
    };

    const accessToken = Cookies.get("accessToken");
    if (accessToken) {
      handleGetInfo();
    }
  }, []);

  useEffect(() => {
    const handleOnlineUsers = (users) => {
      setOnlineUsers(Array.isArray(users) ? users : []);
    };
    const handleConnect = () => {
      if (info?._id) {
        socket.emit("setUserOnline", info._id);
      }
    };

    socket.on("onlineUsers", handleOnlineUsers);
    socket.on("connect", handleConnect);

    return () => {
      socket.off("onlineUsers", handleOnlineUsers);
      socket.off("connect", handleConnect);
    };
  }, [info?._id]);

  if (loading) {
    return <SplashLoading />;
  }

  return (
    <InfoContext.Provider value={{ info, setInfo, onlineUsers }}>
      {children}
    </InfoContext.Provider>
  );
};

export { InfoContext, InfoProvider };
