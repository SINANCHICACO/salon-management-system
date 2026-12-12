
import { useState } from "react";

import {
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";

import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";

import { ActiveBusinessProvider } from "../context/ActiveBusinessContext";
import { NotificationProvider } from "../context/NotificationContext";

import "./SalonLayout.css";

export default function SalonLayout() {
  // Mobile sidebar drawer
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Desktop and tablet sidebar collapse
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  return (
    <ActiveBusinessProvider>
      <NotificationProvider>
        <div
          className={`app-layout ${
            sidebarCollapsed ? "sidebar-collapsed" : ""
          }`}
        >
          <Sidebar
            currentPath={location.pathname}
            onNavigate={navigate}
            open={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            collapsed={sidebarCollapsed}
            onToggleCollapse={() =>
              setSidebarCollapsed((previous) => !previous)
            }
          />

          <div className="main-layout">
            <Topbar
              onMenuClick={() => setSidebarOpen(true)}
            />

            <main className="page-content">
              <Outlet />
            </main>
          </div>
        </div>
      </NotificationProvider>
    </ActiveBusinessProvider>
  );
}
