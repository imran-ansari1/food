import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from "react-router-dom";

interface MenuItem {
  menu_id: string;
  dish_name: string;
  description: string;
  price: string;
  category: string;

  dish_img: string;
}

const OurMenus: React.FC = () => {
  const [groupedMenus, setGroupedMenus] = useState<Record<string, MenuItem[]>>({});

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_BASE_URL}menu/getmenus`)
      .then((res) => {
        const grouped: Record<string, MenuItem[]> = {};

        res.data.forEach((item: MenuItem) => {
          const category = item.category?.trim() || 'Others';
          if (!grouped[category]) grouped[category] = [];
          grouped[category].push(item);
        });

        setGroupedMenus(grouped);
      })
      .catch((err) => {
        console.log('Error fetching menus:', err);
      });
  }, []);

  return (
    <section className="py-12 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <span className="text-orange-500 text-lg uppercase font-semibold">Specialties</span>
          <h2 className="text-3xl md:text-4xl font-bold mt-2">Our Menu</h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Object.entries(groupedMenus).map(([category, items]) => (
            <div key={category} className="border border-gray-200 rounded-xl p-4 shadow-sm">
              <h3 className="text-xl font-semibold text-center text-gray-800 mb-4">{category}</h3>
              {items.slice(0, 3).map((item) => (
                <Link
                  to={`/dish/${item.menu_id}`}
                  key={item.menu_id}
                  className="flex mb-4 pb-4 border-b last:border-b-0 last:pb-0 last:mb-0 hover:bg-orange-50 transition rounded-lg"
                  style={{ textDecoration: 'none', color: 'inherit' }} // optional, for no underline/color
                >
              
                    <img
                      src={`${import.meta.env.VITE_API_BASE_URL}${item.dish_img}`}
                      alt={item.dish_name}
                      className="min-w-[90px] min-h-[90px] w-[90px] h-[90px] object-contain rounded-lg mr-5"
                    />
                    <div className="flex-1">
                      <div className="mb-2 max-w-full overflow-hidden">
                        <h4 className="text-xl font-medium text-gray-900 leading-snug break-words">
                          {item.dish_name}
                        </h4>
                        <span className="text-lg text-orange-500 font-semibold block mt-1">₹{item.price}</span>
                      </div>
                      {item.description && (
                        <p className="text-gray-500 text-sm">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OurMenus;
