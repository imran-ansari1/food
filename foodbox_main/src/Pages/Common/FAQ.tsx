import React, { useEffect, useState } from "react";
import axios from "axios";
import Breadcrumb from "../../Components/shared/BreadCrumb";

type FAQItem = {
  faq_id: number;
  question: string;
  answer: string;
  type: string;
};

const FAQ = () => {
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

 useEffect(() => {
  const fetchFAQs = async () => {
    try {
      const baseURL = import.meta.env.VITE_API_BASE_URL.replace(/\/?$/, "/");
      const userType = localStorage.getItem("userType");
      const mappedType = userType?.toLowerCase() || "customer";

      const res = await axios.get<FAQItem[]>(
        `${baseURL}faqs/all?type=${encodeURIComponent(mappedType)}`
      );
    
      setFaqs(res.data);
    } catch (err) {
      console.error("Failed to load FAQs", err);
    }
  };

  fetchFAQs();
}, []);

  const toggleFAQ = (index: number) =>
    setOpenIndex((i) => (i === index ? null : index));

  return (
    <>
      <Breadcrumb
        title="FAQ's"
        paths={[{ name: "Home", url: "/" }, { name: "FAQ's" }]}
      />

      <div className="min-h-screen bg-white px-4 py-10 sm:px-8 lg:px-24">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-gray-800 mb-4">
            <span>General </span>
            <span className="text-[#e52b34] font-bold">Frequently</span>{" "}
            <span>Asked Questions</span>
          </h2>

          {faqs.length > 0 ? (
            faqs.map((faq, idx) => (
              <div
                key={faq.faq_id}
                className="mb-6 bg-gray-50 shadow-md p-4 hover:shadow-lg transition"
              >
                <div
                  className="flex justify-between cursor-pointer"
                  onClick={() => toggleFAQ(idx)}
                >
                  <div className="font-semibold">{faq.question}</div>
                  <div className="text-2xl text-[#e52b34]">
                    {openIndex === idx ? "−" : "+"}
                  </div>
                </div>
                {openIndex === idx && (
                  <div className="mt-3 border-l-4 border-[#e52b34] pl-4 text-gray-700">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="text-center text-gray-500">No FAQs available.</p>
          )}
        </div>
      </div>
    </>
  );
};

export default FAQ;
