

import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { FaStar } from "react-icons/fa";

const FoodDetails = () => {
  const { id } = useParams();
  const [food, setFood] = useState(null);

  useEffect(() => {
    const fetchFood = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/foods/${id}`);
        setFood(res.data);
      } catch (err) {
        console.error("Error fetching food details:", err);
      }
    };
    fetchFood();
  }, [id]);

  if (!food) {
    return <div className="text-center mt-10">Loading food details...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="flex justify-between items-center p-4 bg-white shadow-md">
        <Link to="/" className="flex items-center">
          <img src="/logo.png" alt="Logo" className="h-12 w-auto object-contain" />
        </Link>
        <nav>
          <Link to="/" className="px-3 text-gray-700 hover:text-black">
            Home
          </Link>
          <Link to="/search" className="px-3 text-gray-700 hover:text-black">
            Search
          </Link>
        </nav>
      </header>

      {/* Food Details Section */}
      <div className="max-w-4xl mx-auto mt-10 bg-white p-6 rounded-2xl shadow-lg">
        <img
          src={`http://localhost:5000/uploads/${food.image}`}
          alt={food.name}
          className="w-full h-80 object-cover rounded-lg"
        />

        <div className="mt-6">
          <h1 className="text-3xl font-bold">{food.name}</h1>
          <p className="text-gray-600 mt-2">{food.description}</p>

          {/* Veg/Non-Veg logo */}
          <div className="flex items-center mt-4">
            {food.isVeg ? (
              <img src="/veg.png" alt="Veg" className="h-6 w-6" />
            ) : (
              <img src="/nonveg.png" alt="Non-Veg" className="h-6 w-6" />
            )}
            <span className="ml-2 text-gray-700">
              {food.isVeg ? "Vegetarian" : "Non-Vegetarian"}
            </span>
          </div>

          {/* Ratings */}
          <div className="flex items-center mt-3 text-yellow-500">
            {[...Array(5)].map((_, i) => (
              <FaStar
                key={i}
                className={
                  i < Math.round(food.rating || 0)
                    ? "fill-current"
                    : "text-gray-300"
                }
              />
            ))}
            <span className="ml-2 text-gray-600">{food.rating || 0}</span>
          </div>

          {/* Price */}
          <div className="mt-4 text-2xl font-semibold text-green-600">
            ₹{food.price}
          </div>

          {/* Add to Cart */}
          <button className="mt-6 w-full bg-green-600 text-white py-3 rounded-lg text-lg font-bold hover:bg-green-700 transition">
            Add to Cart
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white text-center py-4 mt-10">
        <p>© 2025 LE-BReak. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default FoodDetails;
