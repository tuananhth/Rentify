import { createBrowserRouter } from "react-router-dom";
import GuestLayout from "../components/layouts/guest/GuestLayout";
import FeedLayout from "../components/layouts/FeedLayout";
import Home from "../pages/guest/Home";
import Logout from "../pages/guest/Logout";
import Register from "../pages/guest/auth/Register";
import Login from "../pages/guest/auth/Login";
import ProtectedRouter from "./ProtectedRouter";
import GuestRouter from "./GuestRouter";
import ProtectedLayout from "../components/layouts/protected/ProtectedLayout";
import Contact from "../pages/guest/Contact";
import About from "../pages/guest/About";
import Forbidden from "../pages/guest/Forbidden";
import NotFound from "../pages/guest/NotFound";
import PrivateRouter from "./PrivateRouter";
import PrivateLayout from "../components/layouts/private/PrivateLayout";
import DashboardAdmin from "../pages/private/DashboardAdmin";
import Users from "../pages/private/Users";
import Categories from "../pages/private/Categories";
import AdminRooms from "../pages/private/Rooms";
import Reports from "../pages/private/Reports";
import ForgotPassword from "../pages/guest/auth/ForgotPassword";
import Rooms from "../pages/guest/Rooms";
import Feed from "../pages/guest/Feed";
import Dashboard from "../pages/protected/Dashboard";
import Profile from "../pages/protected/Profile";
import Favorites from "../pages/protected/Favorites";
import Bookings from "../pages/protected/Bookings";
import Chat from "../pages/protected/Chat";
import Notifications from "../pages/protected/Notifications";
import MyRooms from "../pages/protected/landlord/MyRooms";
import LandlordBookings from "../pages/protected/landlord/LandlordBookings";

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
        element: <FeedLayout />,
        children: [
          {
            path: "/feed",
            element: <Feed />,
          },
          {
            element: <ProtectedRouter />,
            children: [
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
                path: "/chat",
                element: <Chat />,
              },
              {
                path: "/notifications",
                element: <Notifications />,
              },
              {
                path: "/landlord/rooms",
                element: <MyRooms />,
              },
              {
                path: "/landlord/bookings",
                element: <LandlordBookings />,
              },
            ],
          },
        ],
      },
      {
        path: "/about",
        element: <About />,
      },
      {
        path: "/contact",
        element: <Contact />,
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
            path: '/forgot-password',
            element: <ForgotPassword />
          },
        ],
      },
      {
        path: "/logout",
        element: <Logout />,
      },
    ],
  },
  {
    element: <ProtectedRouter allowedRoles={["landlord"]} />,
    children: [
      {
        element: <ProtectedLayout />,
        children: [
          {
            path: "/dashboard",
            element: <Dashboard />,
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