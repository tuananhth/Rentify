import { createBrowserRouter } from "react-router-dom";
import GuestLayout from "../layouts/guest/GuestLayout";
import ProtectedLayout from "../layouts/protected/ProtectedLayout";
import PrivateLayout from "../layouts/private/PrivateLayout";
import GuestRouter from "./GuestRouter";
import ProtectedRouter from "./ProtectedRouter";
import PrivateRouter from "./PrivateRouter";
import Home from "../pages/guest/Home";
import Rooms from "../pages/guest/rooms/Rooms";
import RoomDetail from "../pages/guest/rooms/RoomDetail";
import Pricing from "../pages/guest/info/Pricing";
import Contact from "../pages/guest/info/Contact";
import Logout from "../pages/guest/Logout";
import Forbidden from "../pages/guest/errors/Forbidden";
import NotFound from "../pages/guest/errors/NotFound";
import Login from "../pages/guest/auth/Login";
import Register from "../pages/guest/auth/Register";
import ForgotPassword from "../pages/guest/auth/ForgotPassword";
import ResetPassword from "../pages/guest/auth/ResetPassword";
import Profile from "../pages/protected/Profile";
import Favorites from "../pages/protected/Favorites";
import Bookings from "../pages/protected/Bookings";
import Notifications from "../pages/protected/Notifications";
import Dashboard from "../pages/protected/Dashboard";
import MyRooms from "../pages/protected/host/MyRooms";
import HostBookings from "../pages/protected/host/HostBookings";
import DashboardAdmin from "../pages/private/DashboardAdmin";
import Users from "../pages/private/Users";
import Categories from "../pages/private/Categories";
import AdminRooms from "../pages/private/Rooms";
import Reports from "../pages/private/Reports";
import AdminReviews from "../pages/private/Reviews";

const router = createBrowserRouter([
  {
    element: <GuestLayout />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/rooms",
        element: <Rooms />,
      },
      {
        path: "/rooms/:id",
        element: <RoomDetail />,
      },
      {
        path: "/pricing",
        element: <Pricing />,
      },
      {
        path: "/contact",
        element: <Contact />,
      },
      {
        path: "/logout",
        element: <Logout />,
      },
      {
        element: <GuestRouter />,
        children: [
          {
            path: "/login",
            element: <Login />,
          },
          {
            path: "/register",
            element: <Register />,
          },
          {
            path: "/forgot-password",
            element: <ForgotPassword />,
          },
          {
            path: "/reset-password/:token",
            element: <ResetPassword />,
          },
        ],
      },
    ],
  },
  {
    element: <ProtectedRouter />,
    children: [
      {
        element: <ProtectedLayout />,
        children: [
          {
            path: "/dashboard",
            element: <Dashboard />,
          },
          {
            path: "/profile",
            element: <Profile />,
          },
          {
            path: "/favorites",
            element: <Favorites />,
          },
          {
            path: "/bookings",
            element: <Bookings />,
          },
          {
            path: "/notifications",
            element: <Notifications />,
          },
          {
            path: "/host/rooms",
            element: <MyRooms />,
          },
          {
            path: "/host/bookings",
            element: <HostBookings />,
          },
        ],
      },
    ],
  },
  {
    element: <PrivateRouter />,
    children: [
      {
        element: <PrivateLayout />,
        children: [
          {
            path: "/admin/dashboard",
            element: <DashboardAdmin />,
          },
          {
            path: "/admin/users",
            element: <Users />,
          },
          {
            path: "/admin/categories",
            element: <Categories />,
          },
          {
            path: "/admin/rooms",
            element: <AdminRooms />,
          },
          {
            path: "/admin/reports",
            element: <Reports />,
          },
          {
            path: "/admin/reviews",
            element: <AdminReviews />,
          },
        ],
      },
    ],
  },
  {
    path: "/forbidden",
    element: <Forbidden />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

export default router;