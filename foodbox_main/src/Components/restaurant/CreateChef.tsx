import React, { useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';

interface ChefItem {
  chef_id?: number;
  chef_name: string;
  chef_image?: string;
  designation: string;
  description: string;
  restaurant_id: string;
  isactive?: number;
}

interface CreateChefProps {
  onBack: () => void;
  initialValues?: ChefItem;
}

const validationSchema = Yup.object().shape({
  chef_name: Yup.string().required('Chef name is required'),
  designation: Yup.string().required('Designation is required'),
  description: Yup.string().required('Description is required'),
});

const CreateChef: React.FC<CreateChefProps> = ({ onBack, initialValues }) => {
  const [chefImg, setChefImg] = useState<File | null>(null);
  const restaurantId = localStorage.getItem('restaurant_id') || '';

  const formInitialValues = initialValues
    ? {
        ...initialValues,
        restaurant_id: initialValues.restaurant_id || restaurantId,
      }
    : {
        chef_name: '',
        designation: '',
        description: '',
        restaurant_id: restaurantId,
      };

  const handleSubmit = async (values: typeof formInitialValues, { setSubmitting, setErrors }: any) => {
    try {
      if (initialValues) {
        
        const formData = new FormData();
        Object.entries(values).forEach(([key, value]) => {
          if (key !== 'chef_image') {
            formData.append(key, String(value ?? ''));
          }
        });
        if (chefImg) {
          formData.append('chef_image', chefImg);
        }
        await axios.put(
          `${import.meta.env.VITE_API_BASE_URL}chefs/${initialValues.chef_id}`,
          formData,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );
      } else {
       
        const formData = new FormData();
        Object.entries(values).forEach(([key, value]) => {
          if (key !== 'chef_image') {
            formData.append(key, String(value ?? ''));
          }
        });
        if (chefImg) {
          formData.append('chef_image', chefImg);
        }
        await axios.post(`${import.meta.env.VITE_API_BASE_URL}chefs/createchef`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      onBack();
    } catch (err) {
      setErrors({ submit: 'Failed to save chef.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">{initialValues ? 'Edit Chef' : 'Create Chef'}</h2>
        <button
          className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-xl text-sm"
          onClick={onBack}
        >
          ⬅ Back to Chefs
        </button>
      </div>
      <Formik
        initialValues={formInitialValues}
        validationSchema={validationSchema}
        enableReinitialize
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, errors, setFieldValue, values }) => (
          <Form className="grid grid-cols-1 gap-4 max-w-xl bg-white p-6 rounded-lg shadow-md">
            <Field
              name="chef_name"
              placeholder="Chef Name *"
              className="border p-2 rounded-md w-full"
            />
            <ErrorMessage name="chef_name" component="div" className="text-red-600 text-sm" />
            <Field
              name="designation"
              placeholder="Designation *"
              className="border p-2 rounded-md w-full"
            />
            <ErrorMessage name="designation" component="div" className="text-red-600 text-sm" />
            <Field
              as="textarea"
              name="description"
              placeholder="Description *"
              className="border p-2 rounded-md w-full"
            />
            <ErrorMessage name="description" component="div" className="text-red-600 text-sm" />
            <input
              type="file"
              accept="image/*"
              onChange={e => setChefImg(e.target.files?.[0] || null)}
            />
            {(errors as any).submit && (
              <div className="text-red-600">{(errors as any).submit}</div>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#e52b34] text-white py-2 px-4 rounded-md hover:bg-red-700 transition"
            >
              {isSubmitting
                ? initialValues ? 'Updating...' : 'Saving...'
                : initialValues ? 'Update Chef' : 'Save Chef'}
            </button>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default CreateChef; 