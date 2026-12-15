import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Loading from "../../common/Loading";
import { useRouteLoading } from "../../../hooks/useLoading";

const ProtectedLayout = () => {
  const isRouteLoading = useRouteLoading();

  return (
    <div className="min-h-screen">
      {isRouteLoading && <Loading />}
      <Header />
      <main>
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
};

export default ProtectedLayout;