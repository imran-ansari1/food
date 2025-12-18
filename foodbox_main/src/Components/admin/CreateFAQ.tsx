import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import { FaqItem } from '../../utils';


interface CreateFaqProps {
  onBack: () => void;
  initialValues?: FaqItem;
}

const validationSchema = Yup.object().shape({
  question: Yup.string().required('Question is required'),
  answer: Yup.string().required('Answer is required'),
  type: Yup.string().oneOf(['Customer', 'Restaurant Owner', 'Admin'], 'Select a valid type').required('Type is required'),
});

const CreateFaq: React.FC<CreateFaqProps> = ({ onBack, initialValues }) => {

  const formInitialValues = initialValues
    ? { ...initialValues }
    : {
      question: '',
      answer: '',
      type: 'Customer',
    };

  const handleSubmit = async (values: typeof formInitialValues, { setSubmitting, setErrors }: any) => {
    try {
      if (initialValues) {
        // Edit existing FAQ
        await axios.put(`${import.meta.env.VITE_API_BASE_URL}faqs/update/${initialValues.faq_id}`, { ...values });
      } else {
        // Create new FAQ
        await axios.post(`${import.meta.env.VITE_API_BASE_URL}faqs/add`, { ...values });
      }
      onBack();
    } catch (err: any) {
      let errorMessage = 'Failed to save FAQ.';
      if (err.response && err.response.data) {
        if (err.response.data.error) {
          errorMessage = err.response.data.error;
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
        <h2 className="text-2xl font-bold text-gray-800">{initialValues ? 'Edit FAQ' : 'Create FAQ'}</h2>
        <button
          className="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-xl text-sm font-medium text-gray-700 transition duration-200 ease-in-out"
          onClick={onBack}
        >
          ⬅ Back to FAQ List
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

            <label htmlFor="question" className="text-gray-700 text-sm font-medium">Question *</label>
            <Field
              id="question"
              name="question"
              placeholder="Enter question"
              className="border border-gray-300 p-3 rounded-md w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <ErrorMessage name="question" component="div" className="text-red-600 text-sm mt-1" />

            <label htmlFor="answer" className="text-gray-700 text-sm font-medium">Answer *</label>
            <Field
              as="textarea"
              id="answer"
              name="answer"
              placeholder="Enter answer"
              className="border border-gray-300 p-3 rounded-md w-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={4}
            />
            <ErrorMessage name="answer" component="div" className="text-red-600 text-sm mt-1" />

            <label htmlFor="type" className="text-gray-700 text-sm font-medium">FAQ For *</label>
            <Field
              as="select"
              id="type"
              name="type"
              className="border border-gray-300 p-3 rounded-md w-full appearance-none bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="Customer">Customer</option>
              <option value="Restaurant Owner">Restaurant Owner</option>
              <option value="Admin">Admin</option>
            </Field>
            <ErrorMessage name="type" component="div" className="text-red-600 text-sm mt-1" />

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
                : initialValues ? 'Update FAQ' : 'Save FAQ'}
            </button>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default CreateFaq;
