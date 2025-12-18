import React, { useState } from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import { useNavigate } from 'react-router-dom';
import RestaurantDashbaordNavigation from '../../Components/restaurant/RestaurantDashbaordNavigation';

const DeleteAccount: React.FC = () => {
  const navigate = useNavigate();

  return (
    <>
      <Breadcrumb title="Restaurant Dashboard" paths={[{ name: 'Home', url: '/' }, { name: 'Delete Account', url: '/delete-account' }]} />
      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
              <RestaurantDashbaordNavigation/>
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-3xl font-bold text-gray-800 mb-6 capitalize">Delete Account</h2>
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default DeleteAccount;
