import React from 'react'
import img1 from '../../assets/image_1.jpg'
import img2 from '../../assets/image_2.jpg'
import img3 from '../../assets/image_3.jpg'
const RecentBlog: React.FC = () => {
  return (
    <section className="ftco-section bg-light">
  <div className="container">
    <div className="row justify-content-center mb-5 pb-2">
      <div className="col-md-7 text-center heading-section ftco-animate fadeInUp ftco-animated">
        <span className="subheading">Blog</span>
        <h2 className="mb-4">Recent Blog</h2>
      </div>
    </div>
    <div className="row">
      <div className="col-md-4 ftco-animate fadeInUp ftco-animated">
        <div className="blog-entry">
          <a
            href="blog-single.html"
            className="block-20"
            style={{ backgroundImage: `url(${img1})` }}
          ></a>
          <div className="text px-4 pt-3 pb-4">
            <div className="meta">
              <div>
                <a href="#">August 3, 2020</a>
              </div>
              <div>
                <a href="#">Admin</a>
              </div>
            </div>
            <h3 className="heading">
              <a href="#">
                Even the all-powerful Pointing has no control about the blind
                texts
              </a>
            </h3>
            <p className="clearfix">
              <a href="#" className="float-left read btn btn-primary">
                Read more
              </a>
              <a href="#" className="float-right meta-chat">
                <span className="fa fa-comment" /> 3
              </a>
            </p>
          </div>
        </div>
      </div>
      <div className="col-md-4 ftco-animate fadeInUp ftco-animated">
        <div className="blog-entry">
          <a
            href="blog-single.html"
            className="block-20"
            style={{ backgroundImage: `url(${img2})` }}
          ></a>
          <div className="text px-4 pt-3 pb-4">
            <div className="meta">
              <div>
                <a href="#">August 3, 2020</a>
              </div>
              <div>
                <a href="#">Admin</a>
              </div>
            </div>
            <h3 className="heading">
              <a href="#">
                Even the all-powerful Pointing has no control about the blind
                texts
              </a>
            </h3>
            <p className="clearfix">
              <a href="#" className="float-left read btn btn-primary">
                Read more
              </a>
              <a href="#" className="float-right meta-chat">
                <span className="fa fa-comment" /> 3
              </a>
            </p>
          </div>
        </div>
      </div>
      <div className="col-md-4 ftco-animate fadeInUp ftco-animated">
        <div className="blog-entry">
          <a
            href="blog-single.html"
            className="block-20"
            style={{ backgroundImage: `url(${img3})` }}
          ></a>
          <div className="text px-4 pt-3 pb-4">
            <div className="meta">
              <div>
                <a href="#">August 3, 2020</a>
              </div>
              <div>
                <a href="#">Admin</a>
              </div>
            </div>
            <h3 className="heading">
              <a href="#">
                Even the all-powerful Pointing has no control about the blind
                texts
              </a>
            </h3>
            <p className="clearfix">
              <a href="#" className="float-left read btn btn-primary">
                Read more
              </a>
              <a href="#" className="float-right meta-chat">
                <span className="fa fa-comment" /> 3
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

  )
}

export default RecentBlog
