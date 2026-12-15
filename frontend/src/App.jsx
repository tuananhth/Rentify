import { RouterProvider } from "react-router-dom";
import router from "./routes/Router";
import { ToastProvider } from "./contexts/ToastContext";
import { InfoProvider } from "./contexts/InfoContext";
import { LoadingProvider } from "./contexts/LoadingContext";
import { GoogleOAuthProvider } from "@react-oauth/google";

function App() {
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GG_CLIENT_ID}>
      <LoadingProvider>
        <ToastProvider>
          <InfoProvider>
            <RouterProvider router={router} />
          </InfoProvider>
        </ToastProvider>
      </LoadingProvider>
    </GoogleOAuthProvider>
  );
}

export default App;