import React from 'react'
import Breadcrumb from '../../Components/shared/BreadCrumb'

const TermOfUse: React.FC = () => {
  return (
    <>
      <Breadcrumb
        title="Terms of Use"
        paths={[
          { name: 'Home', url: '/' },
          { name: 'Terms of Use' }
        ]}
      />

      <section className="ftco-section ftco-wrap-about ftco-no-pb ftco-no-pt">
        <div className="container">
          <div className="row no-gutters">
            <div className="col-md-12 wrap-about py-5 ftco-animate img fadeInUp ftco-animated">
              <div className="row pb-5 pb-md-0">
                <div className="col-lg-8 mx-auto">
                  <div className="heading-section mb-4">
                    <span className="subheading">Legal</span>
                    <h2 className="mb-4">Terms of Use</h2>
                  </div>
                  <div className="content text-gray-700 space-y-6">
                    <p>
                      Welcome to <strong>FoodHub</strong>! These terms of use ("Terms") govern your access to and use of our website and services. By accessing or using FoodHub, you agree to be bound by these Terms. If you do not agree with any part of these Terms, you must not use our services.
                    </p>
                    <h3 className="text-xl font-medium">1. Acceptance of Terms</h3>
                    <p>
                      You must agree to these Terms in order to place orders, view menus, or otherwise interact with our platform. FoodHub reserves the right to modify these Terms at any time; changes will take effect upon posting.
                    </p>
                    <h3 className="text-xl font-medium">2. Use of the Service</h3>
                    <p>
                      FoodHub allows you to browse restaurant listings, view menus, place orders, and track deliveries. You are responsible for providing accurate information and for maintaining the confidentiality of your account credentials.
                    </p>
                    <h3 className="text-xl font-medium">3. User Content</h3>
                    <p>
                      Any reviews, ratings, comments, or other content you submit must be truthful and not infringe on any third party rights. We reserve the right to remove or modify any content that violates these Terms.
                    </p>
                    <h3 className="text-xl font-medium">4. Intellectual Property</h3>
                    <p>
                      All content on FoodHub, including text, graphics, logos, and images, is the property of FoodHub or its content suppliers and is protected by copyright and other laws.
                    </p>
                    <h3 className="text-xl font-medium">5. Disclaimers and Limitation of Liability</h3>
                    <p>
                      FoodHub is provided "as is" and "as available". We make no warranties of any kind. To the extent permitted by law, FoodHub shall not be liable for any indirect, incidental, or consequential damages arising out of your use of the service.
                    </p>
                    <h3 className="text-xl font-medium">6. Governing Law</h3>
                    <p>
                      These Terms are governed by the laws of [Your Country/State]. Any dispute will be subject to the exclusive jurisdiction of the courts in that jurisdiction.
                    </p>
                    <h3 className="text-xl font-medium">7. Contact Us</h3>
                    <p>
                      For questions or concerns regarding these Terms, please contact us at <a href="mailto:support@foodhub.com" className="text-[#e52b34] hover:underline">support@foodhub.com</a>.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default TermOfUse;
