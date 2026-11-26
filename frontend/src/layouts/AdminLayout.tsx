import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';

/**
 * AdminLayout — Admin Dashboard visual shell.
 *
 * Structure:
 *   Sidebar   (desktop: fixed column | mobile: slide-over drawer)
 *   Main area
 *     Header  (sticky top bar: breadcrumb, notifications, user avatar)
 *     <Outlet /> (admin page content, scrollable)
 *
 * Responsive behaviour:
 *   Desktop (md+): Sidebar always visible as a fixed left column.
 *   Mobile (<md):  Sidebar hidden; opens as a slide-over drawer via hamburger.
 *
 * Auth context:
 *   AdminAuthProvider is provided at the route level by AdminAuthWrapper in App.tsx,
 *   NOT here. This keeps the login page inside the same context without the sidebar.
 */
export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-warm-50 overflow-hidden">
      {/* ---- Sidebar ---- */}
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* ---- Main area ---- */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Sticky top header */}
        <AdminHeader onMenuOpen={() => setSidebarOpen(true)} />

        {/* Scrollable content */}
        <main
          id="admin-main-content"
          className="flex-1 overflow-y-auto p-6 lg:p-8"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
