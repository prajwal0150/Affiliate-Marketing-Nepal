import React, { useState } from "react";
import { useOutletContext, Outlet } from "react-router-dom";
import AdminSidebar from "./admin/sidebar";
import ClientSidebar from "./client/sidebar";
import Header from "./admin/header"; // Header can be shared or role-aware

const DashboardLayout = () => {
  const user = useOutletContext();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950 font-sans">
      {user?.role === "admin" ? (
        <AdminSidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
      ) : (
        <ClientSidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} user={user} />
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header toggleSidebar={toggleSidebar} user={user} />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 custom-scrollbar">
          <Outlet context={user} />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
