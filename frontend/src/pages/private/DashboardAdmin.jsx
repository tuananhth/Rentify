import { useEffect, useState } from "react";
import { Alert, Card, Col, Row, Statistic, Typography } from "antd";
import {
  UserOutlined,
  TeamOutlined,
  HomeOutlined,
  FlagOutlined,
} from "@ant-design/icons";
import { adminDashboardApi } from "../../apis/admin/dashboardApi";

const { Title, Paragraph } = Typography;

const DashboardAdmin = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalLandlords: 0,
    totalRooms: 0,
    pendingReports: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchDashboardStats = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await adminDashboardApi();
        if (isMounted && res?.data) {
          setStats({
            totalUsers: res.data.totalUsers ?? 0,
            totalLandlords: res.data.totalLandlords ?? 0,
            totalRooms: res.data.totalRooms ?? 0,
            pendingReports: res.data.pendingReports ?? 0,
          });
        }
      } catch (err) {
        if (isMounted) {
          setError(err?.message || "Không thể tải dữ liệu thống kê hệ thống.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboardStats();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <Card
      style={{
        borderRadius: 16,
        border: "1px solid #e2e8f0",
        boxShadow: "0 1px 3px rgba(15, 23, 42, 0.04)",
      }}
      styles={{ body: { padding: 24 } }}
    >
      <div className="mb-6">
        <Title level={4} style={{ marginBottom: 4 }}>
          Tổng quan hệ thống
        </Title>
        <Paragraph type="secondary" style={{ marginBottom: 0 }}>
          Theo dõi nhanh tình hình người dùng, phòng trọ và báo cáo vi phạm.
        </Paragraph>
      </div>

      {error && (
        <Alert
          type="error"
          showIcon
          message={error}
          className="mb-4"
        />
      )}

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card style={{ borderRadius: 12, borderColor: "#e2e8f0" }}>
            <Statistic
              title="Người dùng"
              value={stats.totalUsers}
              loading={loading}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card style={{ borderRadius: 12, borderColor: "#e2e8f0" }}>
            <Statistic
              title="Chủ trọ"
              value={stats.totalLandlords}
              loading={loading}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card style={{ borderRadius: 12, borderColor: "#e2e8f0" }}>
            <Statistic
              title="Phòng trọ"
              value={stats.totalRooms}
              loading={loading}
              prefix={<HomeOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card style={{ borderRadius: 12, borderColor: "#e2e8f0" }}>
            <Statistic
              title="Báo cáo chờ xử lý"
              value={stats.pendingReports}
              loading={loading}
              prefix={<FlagOutlined />}
            />
          </Card>
        </Col>
      </Row>
    </Card>
  );
};

export default DashboardAdmin;