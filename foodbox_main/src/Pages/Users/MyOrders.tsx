import React from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import UserDashboardNavigation from '../../Components/user/UserDashboardNavigation';
import MyOrderList from '../../Components/user/MyOrderList';

const MyOrders: React.FC = () => {


  return (
    <>
      <Breadcrumb title="My Orders" paths={[{ name: 'Home', url: '/' }, { name: 'My Orders' }]} />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <UserDashboardNavigation/>
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg">
              <MyOrderList/>
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default MyOrders;
