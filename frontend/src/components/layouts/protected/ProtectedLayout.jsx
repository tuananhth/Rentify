import { Suspense, useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Loading from "../../common/Loading";
import FloatingChatButton from "../../common/FloatingChatButton";
import { useRouteLoading } from "../../../hooks/useLoading";

const ProtectedLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isRouteLoading = useRouteLoading();

  return (
    <div className="flex min-h-screen bg-rent-background">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col md:p-5">
        <Header onOpenMobile={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 md:p-0">
          {isRouteLoading && <Loading />}
          <Suspense fallback={<Loading />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <FloatingChatButton />
    </div>
  );
};

export default ProtectedLayout;