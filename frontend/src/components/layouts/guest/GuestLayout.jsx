import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import Loading from "../../common/Loading";
import { useRouteLoading } from "../../../hooks/useLoading";

const GuestLayout = () => {
  const isRouteLoading = useRouteLoading();

  return (
    <Suspense fallback={<Loading />}>
      {isRouteLoading && <Loading />}
      <Header />
      <Outlet />
      <Footer />
    </Suspense>
  );
};

export default GuestLayout;