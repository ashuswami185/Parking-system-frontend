import React from 'react';

const SkeletonLoader = ({ type = 'card', rows = 3, count = 1 }) => {
  const renderCardSkeleton = () => (
    <div className="card animate-pulse">
      <div className="flex items-start justify-between">
        <div className="flex-1 space-y-3">
          <div className="h-4 bg-gray-300 rounded w-1/2"></div>
          <div className="h-8 bg-gray-300 rounded w-3/4"></div>
          <div className="h-3 bg-gray-300 rounded w-1/3"></div>
        </div>
        <div className="w-16 h-16 bg-gray-300 rounded-xl"></div>
      </div>
    </div>
  );

  const renderTableSkeleton = () => (
    <div className="card p-0">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              {[...Array(5)].map((_, i) => (
                <th key={i} className="px-6 py-3">
                  <div className="h-4 bg-gray-300 rounded animate-pulse"></div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {[...Array(rows)].map((_, rowIndex) => (
              <tr key={rowIndex}>
                {[...Array(5)].map((_, colIndex) => (
                  <td key={colIndex} className="px-6 py-4">
                    <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderListSkeleton = () => (
    <div className="space-y-3">
      {[...Array(rows)].map((_, index) => (
        <div key={index} className="card animate-pulse">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-300 rounded w-3/4"></div>
              <div className="h-3 bg-gray-300 rounded w-1/2"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderFormSkeleton = () => (
    <div className="card animate-pulse space-y-4">
      {[...Array(rows)].map((_, index) => (
        <div key={index} className="space-y-2">
          <div className="h-4 bg-gray-300 rounded w-1/4"></div>
          <div className="h-10 bg-gray-300 rounded"></div>
        </div>
      ))}
      <div className="flex gap-3 pt-4">
        <div className="h-10 bg-gray-300 rounded w-24"></div>
        <div className="h-10 bg-gray-300 rounded w-24"></div>
      </div>
    </div>
  );

  const renderChartSkeleton = () => (
    <div className="card animate-pulse">
      <div className="h-4 bg-gray-300 rounded w-1/3 mb-4"></div>
      <div className="h-64 bg-gray-200 rounded"></div>
    </div>
  );

  const skeletonTypes = {
    card: renderCardSkeleton,
    table: renderTableSkeleton,
    list: renderListSkeleton,
    form: renderFormSkeleton,
    chart: renderChartSkeleton,
  };

  const SkeletonComponent = skeletonTypes[type] || renderCardSkeleton;

  return (
    <div className="space-y-4">
      {[...Array(count)].map((_, index) => (
        <div key={index}>{SkeletonComponent()}</div>
      ))}
    </div>
  );
};

export default SkeletonLoader;

