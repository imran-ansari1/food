// src/Components/admin/CreateSetting.tsx
import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';

interface SettingItem {
  setting_id?: string;
  setting_name: string;
  setting_value: string;
  isactive: boolean | string;
}

interface CreateSettingProps {
  onBack: () => void;
  initialValues?: {
    setting_id: string;
    setting_name: string;
    setting_value: string;
    isactive?: number;
  };
}

// ✅ Yup validation schema
const validationSchema = Yup.object().shape({
  setting_name: Yup.string()
    .required('Setting name is required')
    .min(2, 'Setting name must be at least 2 characters')
    .max(255, 'Setting name must not exceed 255 characters'),
  setting_value: Yup.string()
    .required('Setting value is required')
    .max(255, 'Setting value must not exceed 255 characters'),
  isactive: Yup.boolean().required('Status is required'),
});

const CreateSetting: React.FC<CreateSettingProps> = ({ onBack, initialValues }) => {
  const formInitialValues: SettingItem = initialValues
    ? {
        setting_name: initialValues.setting_name,
        setting_value: initialValues.setting_value,
        isactive: initialValues.isactive === 1 ? "true" : "false",
      }
    : {
        setting_name: '',
        setting_value: '',
        isactive: "true",
      };

  const handleSubmit = async (values: SettingItem, { setSubmitting, setErrors }: any) => {
    try {
      const payload = {
        setting_name: values.setting_name,
        setting_value: values.setting_value,
        isactive: values.isactive === "true" ? 1 : 0,
      };

      if (initialValues) {
        // Update setting
        await axios.put(`http://localhost:4000/settings/updatesetting`, {
          setting_id: initialValues.setting_id,
          ...payload,
        });
      } else {
        // Create setting
        await axios.post(`http://localhost:4000/settings/addsetting`, payload);
      }

      onBack();
    } catch (err: any) {
      let errorMessage = 'Failed to save setting.';
      if (err.response && err.response.data) {
        errorMessage = typeof err.response.data === 'string' ? err.response.data : err.response.data.message || errorMessage;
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
          {initialValues ? 'Edit Setting' : 'Create Setting'}
        </h2>
        <button
          className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-xl text-sm font-medium text-gray-700 transition duration-200 ease-in-out"
          onClick={onBack}
        >
          ⬅ Back to Settings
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
            <label htmlFor="setting_name" className="text-gray-700 text-sm font-medium">
              Setting Name *
            </label>
            <Field
              id="setting_name"
              name="setting_name"
              placeholder="Enter setting name"
              className="border border-gray-300 p-3 rounded-md w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <ErrorMessage name="setting_name" component="div" className="text-red-600 text-sm mt-1" />

            <label htmlFor="setting_value" className="text-gray-700 text-sm font-medium">
              Setting Value *
            </label>
            <Field
              id="setting_value"
              name="setting_value"
              placeholder="Enter setting value"
              className="border border-gray-300 p-3 rounded-md w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <ErrorMessage name="setting_value" component="div" className="text-red-600 text-sm mt-1" />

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
                : initialValues ? 'Update Setting' : 'Save Setting'}
            </button>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default CreateSetting;
