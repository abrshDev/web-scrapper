import { Routes, Route } from "react-router-dom";
import NavBar from "./components/NavBar";
import HomePage from "./pages/HomePage";
import SignupPage from "./pages/SignupPage";
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./pages/ProfilePage";
import SettingsPage from "./pages/SettingsPage";
import { useAuthStore } from "./store/useAuthStore";
import { useEffect } from "react";
import { Toaster } from "react-hot-toast";
import { Loader } from "lucide-react";
import { useTheme } from "./store/useTheme";

function App() {
  const { authuser, checkauth, ischeckingauth, onlineusers } = useAuthStore();
  console.log("online users :", onlineusers);
  const { theme } = useTheme();
  useEffect(() => {
    checkauth();
  }, [checkauth]);

  if (ischeckingauth && !authuser)
    return (
      <div
        className="flex items-center h-screen justify-center"
        data-theme="retro"
      >
        <Loader className="animate-spin size-10" />
      </div>
    );
  console.log("auth user is :", authuser);
  return (
    <div data-theme={theme}>
      <NavBar />
      <Routes>
        <Route path="/" element={authuser ? <HomePage /> : <LoginPage />} />
        <Route
          path="/signup"
          element={!authuser ? <SignupPage /> : <HomePage />}
        />
        <Route
          path="/login"
          element={!authuser ? <LoginPage /> : <HomePage />}
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route
          path="/profile"
          element={authuser ? <ProfilePage /> : <LoginPage />}
        />
      </Routes>
      <Toaster />
    </div>
  );
}

export default App;
