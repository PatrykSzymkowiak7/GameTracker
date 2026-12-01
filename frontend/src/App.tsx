import { Navigate, Route, Routes } from "react-router-dom";
import { useState } from "react";

import GamesPage from "./pages/GamesPage";
import LoginPage from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import StatisticsPage from "./pages/StatisticsPage";
import SettingsPage from "./pages/SettingsPage";

import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import AuthLayout from "./layouts/AuthLayout";

function App() {
    return (
        <Routes>
            <Route element={<PublicRoute />}>
                <Route element={<AuthLayout />}>
                    <Route path="/login" element={<LoginPage/>} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Route>
            </Route>

            <Route element={<ProtectedRoute />}>
                <Route element={<MainLayout/>}>
                    <Route path="/" element={<Navigate to="/library" replace />} />
                    <Route path="/library" element={<GamesPage />} />
                    <Route path="/statistics" element={<StatisticsPage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                    <Route path="*" element={<Navigate to="/library" replace />} />
                </Route>
            </Route>
        </Routes>
    );
}

export default App;