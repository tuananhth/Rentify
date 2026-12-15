import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

export const useRouteLoading = (delay = 300) => {
  const { pathname } = useLocation();
  const [isRouteLoading, setIsRouteLoading] = useState(false);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    setIsRouteLoading(true);
    const timer = setTimeout(() => {
      setIsRouteLoading(false);
    }, delay);

    return () => clearTimeout(timer);
  }, [pathname, delay]);

  return isRouteLoading;
};
