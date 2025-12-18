import React from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';

const RefundPolicy: React.FC = () => (
  <>
    <Breadcrumb
      title="Refund Policy"
      paths={[
        { name: 'Home', url: '/' },
        { name: 'Refund Policy' }
      ]}
    />
    <section className="ftco-section ftco-wrap-about ftco-no-pb ftco-no-pt bg-gray-100 min-h-screen">
      <div className="container">
        <div className="row no-gutters">
          <div className="col-md-12 wrap-about py-5 ftco-animate img fadeInUp ftco-animated">
            <div className="row pb-5 pb-md-0">
              <div className="col-lg-8 mx-auto">
                <div className="heading-section mb-4">
                  <span className="subheading">Legal</span>
                  <h2 className="mb-4 text-3xl font-semibold text-gray-800">Refund Policy</h2>
                </div>
                <div className="content text-gray-700 space-y-6">
                  <p>
                    At <strong>Meal 24x7</strong>, we aim to provide the best food delivery experience. However, if something goes wrong, we are here to support you.
                  </p>

                  <h3 className="text-xl font-medium">1. Eligibility for Refund</h3>
                  <ul className="list-disc ml-6 space-y-2">
                    <li>Wrong item delivered</li>
                    <li>Missing items in your order</li>
                    <li>Food not delivered</li>
                    <li>Cancelled order but payment was processed</li>
                    <li>Food in poor condition (spoiled, spilled, or damaged)</li>
                  </ul>

                  <h3 className="text-xl font-medium">2. Refund Request Process</h3>
                  <p>
                    Contact our support team within <strong>2 hours</strong> of delivery. Provide your order ID and issue details. In some cases, we may request a photo of the problem.
                  </p>

                  <h3 className="text-xl font-medium">3. Refund Timeline</h3>
                  <p>
                    Once approved, refunds will be processed to your original payment method within <strong>5–7 business days</strong>.
                  </p>

                  <h3 className="text-xl font-medium">4. Non-Refundable Cases</h3>
                  <ul className="list-disc ml-6 space-y-2">
                    <li>Change of mind after ordering</li>
                    <li>Incorrect address entered by the user</li>
                    <li>Late delivery due to weather, traffic, or external factors</li>
                  </ul>

                  <h3 className="text-xl font-medium">5. Contact Us</h3>
                  <p>
                    For refund issues or questions, please email us at <a href="mailto:support@meal24x7.com" className="text-[#e52b34] hover:underline">support@meal24x7.com</a>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </>
);

export default RefundPolicy;
