import { Suspense, useState } from "react";
import { ConfigProvider, Layout } from "antd";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Loading from "../../common/Loading";
import { useRouteLoading } from "../../../hooks/useLoading";

const { Content } = Layout;

const PrivateLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const isRouteLoading = useRouteLoading();

  return (
    <ConfigProvider
      wave={{ disabled: true }}
      theme={{
        token: {
          colorPrimary: "#0045a8",
          colorSuccess: "#10b981",
          colorWarning: "#f59e0b",
          colorError: "#dc2626",
          colorInfo: "#0284c7",
          colorText: "#172b4d",
          colorTextSecondary: "#475569",
          colorBorder: "#e2e8f0",
          colorBgLayout: "#f7f8fa",
          fontFamily: '"Roboto", sans-serif',
          borderRadius: 10,
        },
        components: {
          Menu: {
            itemSelectedBg: "#0045a8",
            itemSelectedColor: "#ffffff",
            itemHoverBg: "#eaf2ff",
            itemHoverColor: "#0045a8",
            itemBorderRadius: 10,
            itemMarginInline: 12,
            itemHeight: 44,
          },
        },
      }}
    >
      <Layout style={{ minHeight: "100vh", background: "#f7f8fa" }}>
        <Header />
        <Layout style={{ background: "#f7f8fa" }}>
          <Sidebar
            collapsed={collapsed}
            onToggle={() => setCollapsed((prev) => !prev)}
          />
          <Content style={{ padding: 24, background: "#f7f8fa" }}>
            {isRouteLoading && <Loading />}
            <Suspense fallback={<Loading />}>
              <Outlet />
            </Suspense>
          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  );
};

export default PrivateLayout;
