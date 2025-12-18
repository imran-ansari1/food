import React from 'react';

interface BlogCardProps {
  title: string;
  date: string;
  author: string;
  comments: number;
  image: string;
  link: string;
  
}

const BlogCard: React.FC<BlogCardProps> = ({ title, date, author, comments, image, link }) => {
  return (
    <div className="col-md-4 ftco-animate fadeInUp ftco-animated">
      <div className="blog-entry">
        <a href={link} className="block-20" style={{ backgroundImage: `url(${image})` }}></a>
        <div className="text px-4 pt-3 pb-4">
          <div className="meta">
            <div><a href="#">{date}</a></div>
            <div><a href="#">{author}</a></div>
          </div>
          <h3 className="heading"><a href={link}>{title}</a></h3>
          <p className="clearfix">
            <a href={link} className="float-left read btn btn-primary">Read more</a>
            <a href="#" className="float-right meta-chat">
              <span className="fa fa-comment"></span> {comments}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default BlogCard;
