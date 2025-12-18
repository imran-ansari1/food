import React from 'react';
import BlogCard from '../../Components/shared/BlogCard';
import Breadcrumb from '../../Components/shared/BreadCrumb';
import blogImg from '../../assets/dessert-2.jpg';
const blogData = [
  {
    id: 1,
    title: 'Even the all-powerful Pointing has no control about the blind texts',
    date: 'August 3, 2020',
    author: 'Admin',
    comments: 3,
    image: blogImg,
    link: 'blog-single.html',
  },
  {
    id: 2,
    title: 'Even the all-powerful Pointing has no control about the blind texts',
    date: 'August 3, 2020',
    author: 'Admin',
    comments: 3,
    image: blogImg,
    link: 'blog-single.html',
  },
  
];

const Blogs: React.FC = () => {
  return (
    <>
    <Breadcrumb title="Blogs" paths={[{ name: 'Home', url: '/' }, { name: 'Blogs' }]} />
    <section className="ftco-section bg-light">
      <div className="container">
        <div className="row">
          {blogData.map(post => (
            <BlogCard
              key={post.id}
              title={post.title}
              date={post.date}
              author={post.author}
              comments={post.comments}
              image={post.image}
              link={post.link}
            />
          ))}
        </div>

        <div className="row no-gutters my-5">
          <div className="col text-center">
            <div className="block-27">
              <ul>
                <li><a href="#">&lt;</a></li>
                <li className="active"><span>1</span></li>
                <li><a href="#">2</a></li>
                <li><a href="#">3</a></li>
                <li><a href="#">4</a></li>
                <li><a href="#">5</a></li>
                <li><a href="#">&gt;</a></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
    </>
  );
};

export default Blogs;
