import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import { categoryItem } from '../../utils';

interface CreateCategoryProps {
  onBack: () => void;
  initialValues?: categoryItem;
}

const validationSchema = Yup.object().shape({
  category_name: Yup.string()
    .required('Category name is required')
    .min(2, 'Category name must be at least 2 characters')
    .max(255, 'Category name must not exceed 255 characters'),
  isactive: Yup.boolean().required('Status is required'),
});

const CreateCategory: React.FC<CreateCategoryProps> = ({ onBack, initialValues }) => {
  const formInitialValues = initialValues
    ? {
        ...initialValues,
      }
    : {
        category_name: '',
        isactive: true,
      };

  const handleSubmit = async (values: typeof formInitialValues, { setSubmitting, setErrors }: any) => {
    try {
      // Convert isactive to number (1 or 0)
      const payload = {
        ...values,
        isactive: String(values.isactive) === "true" ? 1 : 0,
      };

      if (initialValues) {
        // Edit existing category
        await axios.put(`${import.meta.env.VITE_API_BASE_URL}category/updatecategory`, {
          category_id: initialValues.category_id,
          ...payload,
        });
      } else {
        // Create new category
        await axios.post(`${import.meta.env.VITE_API_BASE_URL}category/createcategory`, {
          ...payload,
        });
      }
      onBack();
    } catch (err: any) {
      let errorMessage = 'Failed to save category.';
      if (err.response && err.response.data) {
        if (err.response.data.error) {
          errorMessage = err.response.data.error;
          if (err.response.data.category_id && err.response.data.category_name) {
            errorMessage += ` (ID: ${err.response.data.category_id}, Category: ${err.response.data.category_name})`;
          }
        } else if (typeof err.response.data === 'string') {
          errorMessage = err.response.data;
        }
      }
      setErrors({ submit: errorMessage });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {initialValues ? 'Edit Category' : 'Create Category'}
        </h2>
        <button
          className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-xl text-sm font-medium text-gray-700 transition duration-200 ease-in-out"
          onClick={onBack}
        >
          ⬅ Back to Categories
        </button>
      </div>

      <Formik
        initialValues={formInitialValues}
        validationSchema={validationSchema}
        enableReinitialize
        onSubmit={handleSubmit}
      >
        {({ isSubmitting, errors }) => (
          <Form className="grid grid-cols-1 gap-4 max-w-xl bg-white p-6 rounded-lg shadow-md">
            <label htmlFor="category_name" className="text-gray-700 text-sm font-medium">
              Category Name *
            </label>
            <Field
              id="category_name"
              name="category_name"
              placeholder="Enter category name"
              className="border border-gray-300 p-3 rounded-md w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <ErrorMessage name="category_name" component="div" className="text-red-600 text-sm mt-1" />

            <label htmlFor="isactive" className="text-gray-700 text-sm font-medium">
              Status *
            </label>
            <Field
              id="isactive"
              as="select"
              name="isactive"
              className="border border-gray-300 p-3 rounded-md w-full appearance-none bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value={"true"}>Active</option>
              <option value={"false"}>Inactive</option>
            </Field>
            <ErrorMessage name="isactive" component="div" className="text-red-600 text-sm mt-1" />

            {(errors as any).submit && (
              <div className="text-red-600 text-sm mt-2">{(errors as any).submit}</div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#e52b34] text-white py-3 px-6 rounded-md hover:bg-red-700 transition duration-200 ease-in-out font-semibold text-lg mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting
                ? initialValues ? 'Updating...' : 'Saving...'
                : initialValues ? 'Update Category' : 'Save Category'}
            </button>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default CreateCategory;