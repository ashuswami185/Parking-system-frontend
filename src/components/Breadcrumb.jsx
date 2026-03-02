import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const Breadcrumb = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  const breadcrumbNameMap = {
    dashboard: 'Dashboard',
    procurements: 'Procurements',
    payments: 'Payments',
    vendors: 'Vendors & Users',
    'mse-gem': 'MSE & GeM Tracking',
    reports: 'Reports & Audit Logs',
    settings: 'Settings',
    profile: 'Profile',
  };

  if (pathnames.length === 0) {
    return null;
  }

  return (
    <nav className="flex items-center space-x-2 text-sm mb-4 px-6 py-3 bg-white rounded-lg shadow-sm">
      <Link
        to="/dashboard"
        className="flex items-center text-gray-500 hover:text-blue-600 transition-colors"
      >
        <Home size={16} />
      </Link>

      {pathnames.map((name, index) => {
        const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;
        const displayName = breadcrumbNameMap[name] || name.charAt(0).toUpperCase() + name.slice(1);

        return (
          <React.Fragment key={name}>
            <ChevronRight size={16} className="text-gray-400" />
            {isLast ? (
              <span className="text-gray-900 font-semibold">
                {displayName}
              </span>
            ) : (
              <Link
                to={routeTo}
                className="text-gray-500 hover:text-blue-600 transition-colors"
              >
                {displayName}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumb;

