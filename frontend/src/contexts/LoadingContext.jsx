import { createContext, useEffect, useState } from "react";
import SplashLoading from "../components/common/SplashLoading";

const LoadingContext = createContext();

const LoadingProvider = ({ children, initialDelay = 1000 }) => {
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, initialDelay);

    return () => clearTimeout(timer);
  }, [initialDelay]);

  if (isInitialLoading) {
    return <SplashLoading />;
  }

  return (
    <LoadingContext.Provider value={{ isInitialLoading, setIsInitialLoading }}>
      {children}
    </LoadingContext.Provider>
  );
};

export { LoadingContext, LoadingProvider };
