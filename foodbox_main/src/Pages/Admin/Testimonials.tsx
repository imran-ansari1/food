import React, { useState } from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import { testimonialItem } from '../../utils/index';
import TestimonialList from '../../Components/admin/TestimonialList';
import CreateTestimonial from '../../Components/admin/CreateTestimonial';
import AdminDashboardNavigation from '../../Components/admin/AdminDashboardNavigation';

const Testimonials: React.FC = () => {
  const [viewMode, setViewMode] = useState<'list' | 'add' | 'edit'>('list');
  const [editItem, setEditItem] = useState<testimonialItem | null>(null);

  const handleAdd = () => {
    setEditItem(null);
    setViewMode('add');
  };

  const handleEdit = (item: testimonialItem) => {
    setEditItem(item);
    setViewMode('edit');
  };

  const handleBackToList = () => {
    setEditItem(null);
    setViewMode('list');
  };

  return (
    <>
      <Breadcrumb title="Testimonials" paths={[{ name: 'Home', url: '/' }, { name: 'Testimonials' }]} />

      <section className="bg-gray-100 py-12 min-h-screen">
        <div className="mx-auto px-4 xl:px-12 max-w-[1600px]">
          <div className="flex flex-col lg:flex-row gap-8">
            <AdminDashboardNavigation />
            <main className="w-full lg:w-3/4 bg-white rounded-2xl shadow-lg p-8">
              {viewMode === 'list' && <TestimonialList onAddClick={handleAdd} onEditClick={handleEdit} />}
              {viewMode === 'add' && <CreateTestimonial onBack={handleBackToList} />}
              {viewMode === 'edit' && editItem && (
                <CreateTestimonial onBack={handleBackToList} initialValues={editItem} />
              )}
            </main>
          </div>
        </div>
      </section>
    </>
  );
};

export default Testimonials;

 