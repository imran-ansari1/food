import React from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import AdminDashboardNavigation from '../../Components/admin/AdminDashboardNavigation';
import AllOrdersList from '../../Components/admin/AllOrdersList';

const AllOrders: React.FC = () => {

  return (
    <>
      <Breadcrumb title="All Orders" paths={[{ name: 'Home', url: '/' }, { name: 'All Orders' }]} />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
              <AdminDashboardNavigation/>
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-0">
              <AllOrdersList />
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default AllOrders;
