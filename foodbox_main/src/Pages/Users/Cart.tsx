import React, { useState } from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import { useNavigate } from 'react-router-dom';
import UserDashboardNavigation from '../../Components/user/UserDashboardNavigation';
import UserCart from '../../Components/user/UserCart';

const Cart: React.FC = () => {
  const navigate = useNavigate();


  return (
    <>
      <Breadcrumb title="My Cart" paths={[{ name: 'Home', url: '/' }, { name: 'My Cart' }]} />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <UserDashboardNavigation/>
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-8">
                 <UserCart/>
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default Cart;
