import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import Loading from "../../common/Loading";
import FloatingChatButton from "../../common/FloatingChatButton";
import { useRouteLoading } from "../../../hooks/useLoading";

const GuestLayout = () => {
  const isRouteLoading = useRouteLoading();

  return (
    <Suspense fallback={<Loading />}>
      {isRouteLoading && <Loading />}
      <div className="flex min-h-screen flex-col">
        <Header />
        <div className="flex flex-1 flex-col">
          <Outlet />
        </div>
        <Footer />
      </div>
      <FloatingChatButton />
    </Suspense>
  );
};

export default GuestLayout;