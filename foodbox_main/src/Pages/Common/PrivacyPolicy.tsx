import React from 'react';
import Breadcrumb from '../../Components/shared/BreadCrumb';

const PrivacyPolicy: React.FC = () => (
  <>
    <Breadcrumb
      title="Privacy Policy"
      paths={[
        { name: 'Home', url: '/' },
        { name: 'Privacy Policy' }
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
                  <h2 className="mb-4 text-3xl font-semibold text-gray-800">Privacy Policy</h2>
                </div>
                <div className="content text-gray-700 space-y-6">
                  <p>
                    Your privacy is important to us. This Privacy Policy explains how we collect, use, and protect your personal information when you use <strong>Meal 24x7.</strong> 
                  </p>
                  <h3 className="text-xl font-medium">1. Information We Collect</h3>
                  <p>
                    We may collect information such as your name, email, address, phone number, and order history when you use our services.
                  </p>
                  <h3 className="text-xl font-medium">2. How We Use Your Information</h3>
                  <p>
                    We use your information to process orders, improve our services, and communicate with you about your account or promotions.
                  </p>
                  <h3 className="text-xl font-medium">3. Data Security</h3>
                  <p>
                    We implement security measures to protect your data. However, no method of transmission over the Internet is 100% secure.
                  </p>
                  <h3 className="text-xl font-medium">4. Sharing Information</h3>
                  <p>
                    We do not sell your personal information. We may share data with trusted partners to provide our services, as required by law.
                  </p>
                  <h3 className="text-xl font-medium">5. Changes to This Policy</h3>
                  <p>
                    We may update this Privacy Policy from time to time. Changes will be posted on this page.
                  </p>
                  <h3 className="text-xl font-medium">6. Contact Us</h3>
                  <p>
                    If you have any questions about this Privacy Policy, please contact us at <a href="mailto:support@meal24x7.com" className="text-[#e52b34] hover:underline">support@meal24x7.com</a>.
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

export default PrivacyPolicy;