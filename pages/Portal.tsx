import {
  ArchiveBoxIcon,
  IdentificationIcon,
  PresentationChartLineIcon,
  TruckIcon,
  UserCircleIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import React from "react";
import { Link } from "react-router-dom";

const Portal: React.FC = () => {
  const modules = [
    {
      name: "Production Floor",
      description: "Dashboard & Batches",
      path: "/production",
      icon: PresentationChartLineIcon,
      color: "bg-blue-600",
      textColor: "text-white",
    },
    {
      name: "Inventory",
      description: "Fabrics, Accessories & Materials",
      path: "/fabrics",
      icon: ArchiveBoxIcon,
      color: "bg-orange-500",
      textColor: "text-white",
    },
    {
      name: "Customers",
      description: "Client Directory & Orders",
      path: "/customers",
      icon: UserGroupIcon,
      color: "bg-indigo-500",
      textColor: "text-white",
    },
    {
      name: "Vendors",
      description: "Suppliers & Catalog",
      path: "/vendors",
      icon: TruckIcon,
      color: "bg-teal-600",
      textColor: "text-white",
    },
    {
      name: "Employees",
      description: "Staff & Roles",
      path: "/employees",
      icon: IdentificationIcon,
      color: "bg-pink-600",
      textColor: "text-white",
    },
    {
      name: "My Profile",
      description: "Account Settings & Details",
      path: "/profile",
      icon: UserCircleIcon,
      color: "bg-slate-700",
      textColor: "text-white",
    },
  ];

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
          GOLCAS Portal
        </h1>
        <p className="mt-3 text-lg text-gray-500">
          Garment Order Life Cycle Automation Software
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-6 max-w-4xl w-full px-4">
        {modules.map((mod) => (
          <Link
            key={mod.name}
            to={mod.path}
            className="group relative bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden flex flex-col items-center p-8 hover:-translate-y-1"
          >
            <div
              className={`h-16 w-16 rounded-2xl flex items-center justify-center mb-4 shadow-md ${mod.color} ${mod.textColor}`}
            >
              <mod.icon className="h-9 w-9" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
              {mod.name}
            </h3>
            <p className="text-sm text-gray-500 mt-2 text-center">
              {mod.description}
            </p>
          </Link>
        ))}
      </div>

      <footer className="mt-20 text-center text-gray-400 text-sm">
        <p>
          Prototype by{" "}
          <a
            href="https://definedsolution.com/"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "#FF3F6B" }}
            className="hover:underline font-medium"
          >
            Defined Solution
          </a>
        </p>
      </footer>
    </div>
  );
};

export default Portal;
