import React from 'react';
import { toast } from 'react-toastify';
import { Formik, Form, Field, ErrorMessage, FormikHelpers } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import { restaurantItem } from '../../utils/index';

interface CreateRestaurantProps {
  onBack: () => void;
  initialValues?: restaurantItem;
}

const timeRegex = /^(0?[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM)$/i;

const getValidationSchema = (isEdit: boolean) =>
  Yup.object().shape({
    restaurant_name: Yup.string().required('Restaurant name is required'),
    contact_number: Yup.string().required('Contact number is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
    cuisine_type: Yup.string().nullable(),
    restaurant_type: Yup.string().required('Restaurant type is required'),
    opening_days: Yup.string().required('Opening days are required'),
    opening_time: Yup.string()
      .required('Opening time is required')
      .matches(timeRegex, 'Format: HH:MM AM/PM'),
    closing_time: Yup.string()
      .required('Closing time is required')
      .matches(timeRegex, 'Format: HH:MM AM/PM'),
    website: Yup.string().url('Invalid URL').nullable(),
    description: Yup.string().nullable(),
    logo: Yup.mixed()
      .nullable()
      .when([], () =>
        isEdit
          ? Yup.mixed().nullable()
          : Yup.mixed().required('Logo is required')
      )
      .test('fileType', 'Only image files allowed', (v) => !v || v instanceof File),
  });

const CreateRestaurant: React.FC<CreateRestaurantProps> = ({ onBack, initialValues }) => {
  const isEdit = Boolean(initialValues);

  const formInitial = initialValues
    ? {
        restaurant_name: initialValues.restaurant_name,
        contact_number: initialValues.contact_number,
        email: initialValues.email,
        cuisine_type: initialValues.cuisine_type,
        restaurant_type: initialValues.restaurant_type,
        opening_days: (initialValues.opening_days || (initialValues as any).Opening_days) || '',
        opening_time: initialValues.opening_time,
        closing_time: initialValues.closing_time,
        website: initialValues.website || '',
        description: initialValues.description || '',
        logo: null as File | null,
      }
    : {
        restaurant_name: '',
        contact_number: '',
        email: '',
        cuisine_type: '',
        restaurant_type: '',
        opening_days: '',
        opening_time: '',
        closing_time: '',
        website: '',
        description: '',
        logo: null as File | null,
      };

  const handleSubmit = async (
    values: typeof formInitial,
    { setSubmitting, setStatus }: FormikHelpers<typeof formInitial>
  ) => {
    const data = new FormData();
    data.append('restaurant_name', values.restaurant_name);
    data.append('contact_number', values.contact_number);
    data.append('email', values.email);
    data.append('cuisine_type', values.cuisine_type);
    data.append('restaurant_type', values.restaurant_type);
    data.append('opening_days', values.opening_days);
    data.append('opening_time', values.opening_time);
    data.append('closing_time', values.closing_time);
    data.append('website', values.website);
    data.append('description', values.description);

    if (values.logo) {
      data.append('logo', values.logo);
    } else if (initialValues) {
      data.append('logo', initialValues.logo);
    }

    try {
      const token = localStorage.getItem('token');
      const baseURL = import.meta.env.VITE_API_BASE_URL;
      const headers: Record<string, string> = { 'Content-Type': 'multipart/form-data' };
      if (token) headers['x-access-token'] = token;

      if (isEdit) {
        await axios.put(
          `${baseURL}restaurant/restaurant/${initialValues!.restaurant_id}`,
          data,
          { headers }
        );
      } else {
        await axios.post(
          `${baseURL}restaurant/add-restaurant`,
          data,
          { headers }
        );
      }
      if (isEdit) {
  await axios.put(
    `${baseURL}restaurant/restaurant/${initialValues!.restaurant_id}`,
    data,
    { headers }
  );
  toast.success('Restaurant updated successfully', { position: 'top-right' }); 
} else {
  await axios.post(
    `${baseURL}restaurant/add-restaurant`,
    data,
    { headers }
  );
  toast.success('Restaurant added successfully', { position: 'top-right' }); 
}

      onBack();
    } catch (err: any) {
      console.error(err);
      setStatus(err.response?.data?.message || 'Save failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 p-6 bg-white rounded-lg shadow-md max-w-3xl mx-auto">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">
          {isEdit ? 'Edit Restaurant' : 'Create Restaurant'}
        </h2>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md text-sm"
        >
          ← Back
        </button>
      </div>

      <Formik
        initialValues={formInitial}
        validationSchema={getValidationSchema(isEdit)}
        enableReinitialize
        onSubmit={handleSubmit}
      >
        {({ setFieldValue, isSubmitting, values, errors, status }) => (
          <Form className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/** Restaurant Name */}
            <div className="flex flex-col">
              <label className="font-medium">Restaurant Name<span className="text-red-500">*</span></label>
              <Field
                name="restaurant_name"
                type="text"
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-red-300"
              />
              <ErrorMessage name="restaurant_name" component="div" className="text-red-500 text-xs mt-1" />
            </div>

            {/** Contact Number */}
            <div className="flex flex-col">
              <label className="font-medium">Contact Number<span className="text-red-500">*</span></label>
              <Field
                name="contact_number"
                type="text"
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-red-300"
              />
              <ErrorMessage name="contact_number" component="div" className="text-red-500 text-xs mt-1" />
            </div>

            {/** Email */}
            <div className="flex flex-col">
              <label className="font-medium">Email<span className="text-red-500">*</span></label>
              <Field
                name="email"
                type="email"
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-red-300"
              />
              <ErrorMessage name="email" component="div" className="text-red-500 text-xs mt-1" />
            </div>

            {/** Cuisine Type */}
            <div className="flex flex-col">
              <label className="font-medium">Cuisine Type</label>
              <Field
                name="cuisine_type"
                type="text"
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-red-300"
              />
            </div>

            {/** Restaurant Type */}
            <div className="flex flex-col">
              <label className="font-medium">Restaurant Type<span className="text-red-500">*</span></label>
              <Field
                as="select"
                name="restaurant_type"
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-red-300"
              >
                <option value="">Select Type</option>
                <option value="Veg">Veg</option>
                <option value="Non-Veg">Non-Veg</option>
                <option value="Both">Both</option>
              </Field>
              <ErrorMessage name="restaurant_type" component="div" className="text-red-500 text-xs mt-1" />
            </div>

            {/** Opening Days */}
            <div className="flex flex-col">
              <label className="font-medium">Opening Days<span className="text-red-500">*</span></label>
              <Field
                name="opening_days"
                type="text"
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-red-300"
              />
              <ErrorMessage name="opening_days" component="div" className="text-red-500 text-xs mt-1" />
            </div>

            {/** Opening Time */}
            <div className="flex flex-col">
              <label className="font-medium">Opening Time<span className="text-red-500">*</span></label>
              <Field
                name="opening_time"
                type="text"
                placeholder="08:00 AM"
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-red-300"
              />
              <ErrorMessage name="opening_time" component="div" className="text-red-500 text-xs mt-1" />
            </div>

            {/** Closing Time */}
            <div className="flex flex-col">
              <label className="font-medium">Closing Time<span className="text-red-500">*</span></label>
              <Field
                name="closing_time"
                type="text"
                placeholder="08:00 PM"
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-red-300"
              />
              <ErrorMessage name="closing_time" component="div" className="text-red-500 text-xs mt-1" />
            </div>

            {/** Website */}
            <div className="flex flex-col lg:col-span-2">
              <label className="font-medium">Website</label>
              <Field
                name="website"
                type="url"
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-red-300"
              />
              <ErrorMessage name="website" component="div" className="text-red-500 text-xs mt-1" />
            </div>

            {/** Description */}
            <div className="flex flex-col lg:col-span-2">
              <label className="font-medium">Description</label>
              <Field
                as="textarea"
                name="description"
                rows={4}
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-red-300 resize-none"
              />
            </div>

            {/* Logo Upload */}
            <div className="flex flex-col lg:col-span-2">
              <label className="font-medium">
                Logo {isEdit ? '(leave blank to keep existing)' : '*'}
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={e => setFieldValue('logo', e.currentTarget.files?.[0] || null)}
                className="mt-1 p-2 border rounded-md focus:ring focus:ring-red-300"
              />
              <ErrorMessage name="logo" component="div" className="text-red-500 text-xs mt-1" />

              {values.logo && (
                <img
                  src={URL.createObjectURL(values.logo)}
                  alt="Preview"
                  className="mt-2 w-24 h-24 object-cover rounded-md border"
                />
              )}
            </div>

            {/* Submit Error & Button */}
            <div className="lg:col-span-2 text-right">
              {status && (
                <div className="text-red-500 text-sm mb-2">{status}</div>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#d92332] hover:bg-[#bb1e2b] text-white font-semibold px-6 py-3 rounded-md transition"
              >
                {isSubmitting
                  ? isEdit ? 'Updating...' : 'Saving...'
                  : isEdit ? 'Update Restaurant' : 'Save Restaurant'}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default CreateRestaurant;
