import React from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import UserDashboardNavigation from '../../Components/user/UserDashboardNavigation';
import UserFavourites from '../../Components/user/UserFavourites';

const Favourites: React.FC = () => {
  return (
    <>
      <Breadcrumb title="My Favourites" paths={[{ name: 'Home', url: '/' }, { name: 'Favourites' }]} />
      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <UserDashboardNavigation />
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-8">
              <UserFavourites />
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default Favourites;

