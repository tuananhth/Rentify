import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Loading from "../../common/Loading";
import { useRouteLoading } from "../../../hooks/useLoading";

const PrivateLayout = () => {
  const isRouteLoading = useRouteLoading();

  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main className="flex-1 bg-white p-6">
          {isRouteLoading && <Loading />}
          <Suspense fallback={<Loading />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
};

export default PrivateLayout;
