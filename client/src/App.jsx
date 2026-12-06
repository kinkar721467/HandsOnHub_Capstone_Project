import { AuthProvider } from "./features/auth/context/AuthContext";
import { ProfileProvider } from "./features/profile/context/ProfileContext";
import AppRouter from "./routes/AppRouter";

export default function App() {
  return (
    <AuthProvider>
      <ProfileProvider>
        <AppRouter />
      </ProfileProvider>
    </AuthProvider>
  );
}
