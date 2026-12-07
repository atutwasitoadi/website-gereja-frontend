import { BrowserRouter } from "react-router-dom";
import { ProfileProvider } from "./context/ProfileContext";
import { AuthProvider } from "./context/AuthContext";
import AppRouter from "./routes/AppRouter";

export default function App() {
  return (
    <BrowserRouter>
      <ProfileProvider>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </ProfileProvider>
    </BrowserRouter>
  );
}