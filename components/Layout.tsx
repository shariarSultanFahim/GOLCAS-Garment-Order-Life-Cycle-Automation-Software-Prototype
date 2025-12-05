import {
  Bars3Icon,
  BellIcon,
  BuildingOffice2Icon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ClipboardDocumentListIcon,
  CubeIcon,
  IdentificationIcon,
  PresentationChartLineIcon,
  Squares2X2Icon,
  SwatchIcon,
  TagIcon,
  TruckIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";
import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MockDb } from "../services/mockDb";
import { Notification } from "../types";

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const location = useLocation();
  const navigate = useNavigate();

  const isPortal = location.pathname === "/";

  // Initialize sidebar state based on screen size
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };

    // Set initial state
    handleResize();

    // Add event listener
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (isPortal) return;

    MockDb.getNotifications().then(setNotifications);

    const interval = setInterval(() => {
      MockDb.getNotifications().then(setNotifications);
    }, 30000);

    return () => clearInterval(interval);
  }, [location.pathname, isPortal]);

  // Close sidebar on mobile route change
  useEffect(() => {
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  }, [location]);

  const handleNotificationClick = (notif: Notification) => {
    setIsNotifOpen(false);
    navigate(notif.link);
  };

  // --- PORTAL LAYOUT ---
  if (isPortal) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-blue-100 opacity-50 blur-3xl"></div>
          <div className="absolute top-40 -left-20 w-72 h-72 rounded-full bg-indigo-100 opacity-50 blur-3xl"></div>
        </div>
        <div className="relative z-10">{children}</div>
      </div>
    );
  }

  // --- APP CONTEXT LOGIC ---
  const getModuleContext = () => {
    const p = location.pathname;

    if (
      p.startsWith("/production") ||
      p.startsWith("/batches") ||
      p.startsWith("/sub-batches")
    ) {
      return {
        title: "Production",
        items: [
          {
            name: "Dashboard",
            path: "/production",
            icon: PresentationChartLineIcon,
          },
          {
            name: "Batches",
            path: "/batches",
            icon: ClipboardDocumentListIcon,
          },
        ],
      };
    }
    if (
      p.startsWith("/fabrics") ||
      p.startsWith("/accessories") ||
      p.startsWith("/materials")
    ) {
      return {
        title: "Inventory",
        items: [
          { name: "Fabrics", path: "/fabrics", icon: SwatchIcon },
          { name: "Accessories", path: "/accessories", icon: TagIcon },
          { name: "Materials", path: "/materials", icon: CubeIcon },
        ],
      };
    }
    if (p.startsWith("/customers")) {
      return {
        title: "Sales",
        items: [
          { name: "Customers", path: "/customers", icon: BuildingOffice2Icon },
        ],
      };
    }
    if (p.startsWith("/vendors")) {
      return {
        title: "Procurement",
        items: [{ name: "Vendors", path: "/vendors", icon: TruckIcon }],
      };
    }
    if (p.startsWith("/employees")) {
      return {
        title: "HR",
        items: [
          { name: "Employees", path: "/employees", icon: IdentificationIcon },
        ],
      };
    }
    if (p.startsWith("/profile")) {
      return {
        title: "Account",
        items: [{ name: "My Profile", path: "/profile", icon: UserCircleIcon }],
      };
    }

    return { title: "App", items: [] };
  };

  const { title, items } = getModuleContext();

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden relative">
      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <div
        className={`${
          isSidebarOpen
            ? "w-64 translate-x-0"
            : "-translate-x-full w-64 lg:w-20 lg:translate-x-0"
        } bg-slate-900 text-white transition-all duration-300 ease-in-out flex flex-col shadow-2xl absolute inset-y-0 left-0 lg:relative z-30 overflow-hidden`}
      >
        <div className="p-4 flex items-center justify-between bg-slate-800 h-16">
          {isSidebarOpen && (
            <span className="font-bold text-lg tracking-wider text-blue-400 uppercase truncate">
              {title}
            </span>
          )}
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className={`p-1 rounded hover:bg-slate-700 text-gray-300 ${
              !isSidebarOpen && "mx-auto"
            }`}
          >
            {isSidebarOpen ? (
              <ChevronLeftIcon className="h-5 w-5" />
            ) : (
              <ChevronRightIcon className="h-5 w-5" />
            )}
          </button>
        </div>

        <nav className="flex-1 py-6 overflow-y-auto">
          <ul className="space-y-1 px-3">
            {items.map((item) => {
              const isActive = location.pathname.startsWith(item.path);
              return (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    className={`flex items-center px-3 py-3 rounded-lg transition-all duration-200 group ${
                      isActive
                        ? "bg-blue-600 text-white shadow-md"
                        : "text-gray-400 hover:bg-slate-800 hover:text-white"
                    }`}
                    title={!isSidebarOpen ? item.name : ""}
                  >
                    <item.icon
                      className={`h-6 w-6 flex-shrink-0 ${
                        isSidebarOpen ? "mr-3" : "mx-auto"
                      }`}
                    />
                    {isSidebarOpen && (
                      <span className="font-medium">{item.name}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-3 border-t border-slate-700 bg-slate-900">
          <Link
            to="/"
            className="flex items-center px-3 py-3 rounded-lg text-gray-400 hover:bg-slate-800 hover:text-white transition-colors"
            title="Back to Apps"
          >
            <Squares2X2Icon
              className={`h-6 w-6 flex-shrink-0 ${
                isSidebarOpen ? "mr-3" : "mx-auto"
              }`}
            />
            {isSidebarOpen && <span className="font-medium">All Apps</span>}
          </Link>
        </div>
      </div>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white shadow-sm border-b border-gray-200 flex items-center justify-between p-4 z-20 h-16">
          <div className="flex items-center">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden mr-4 p-2 rounded-md hover:bg-gray-100"
            >
              <Bars3Icon className="h-6 w-6 text-gray-600" />
            </button>
            <h1 className="text-xl font-bold text-gray-800 lg:hidden">
              {title}
            </h1>
            <div className="hidden lg:flex items-center text-sm text-gray-500">
              <span className="font-medium text-gray-900">{title}</span>
              <ChevronRightIcon className="h-4 w-4 mx-2" />
              <span className="capitalize">
                {location.pathname.split("/")[1]?.replace("-", " ")}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="relative">
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="p-2 text-gray-500 hover:text-gray-700 relative focus:outline-none"
              >
                <BellIcon className="h-6 w-6" />
                {notifications.length > 0 && (
                  <span className="absolute top-1 right-1 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" />
                )}
              </button>

              {isNotifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg py-1 border border-gray-200 z-50 max-h-96 overflow-y-auto">
                  <div className="px-4 py-2 border-b border-gray-100 font-semibold text-gray-700">
                    Notifications
                  </div>
                  {notifications.length === 0 ? (
                    <div className="px-4 py-4 text-sm text-gray-500 text-center">
                      No new notifications
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => handleNotificationClick(n)}
                        className={`px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-0 ${
                          n.type === "ERROR" ? "bg-red-50" : ""
                        }`}
                      >
                        <p
                          className={`text-sm font-medium ${
                            n.type === "ERROR"
                              ? "text-red-700"
                              : "text-gray-800"
                          }`}
                        >
                          {n.message}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(n.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {isNotifOpen && (
              <div
                className="fixed inset-0 z-10"
                onClick={() => setIsNotifOpen(false)}
              />
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
};

export default Layout;
