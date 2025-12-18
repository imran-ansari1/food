import React, { useState } from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import AdminDashboardNavigation from '../../Components/admin/AdminDashboardNavigation';
import AllCouponList from '../../Components/admin/AllCouponList';
import CreateCoupon from '../../Components/admin/CreateCoupon';
import { Coupon } from '../../utils';

const AllCoupons: React.FC = () => {
  const [viewMode, setViewMode] = useState<'list' | 'form'>('list');
  const [editCoupon, setEditCoupon] = useState<Coupon | null>(null);

  const handleAddClick = () => {
    setEditCoupon(null);
    setViewMode('form');
  };

  const handleEditClick = (coupon: Coupon) => {
    setEditCoupon(coupon);
    setViewMode('form');
  };

  const handleBackToList = () => {
    setEditCoupon(null);
    setViewMode('list');
  };

  return (
    <>
      <Breadcrumb 
        title="Coupon Management" 
        paths={[
          { name: 'Home', url: '/' }, 
          { name: 'Coupons' }
        ]} 
      />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <AdminDashboardNavigation />
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-8">
              {viewMode === 'list' ? (
                <AllCouponList 
                  onAddClick={handleAddClick} 
                  onEditClick={handleEditClick} 
                />
              ) : (
                <CreateCoupon 
                  onBack={handleBackToList} 
                  initialValues={editCoupon || undefined} 
                />
              )}
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default AllCoupons;