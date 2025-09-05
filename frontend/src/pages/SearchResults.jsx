import React, { useEffect, useState } from "react";
import { FaSearch, FaUserCircle, FaShoppingCart, FaFacebook, FaInstagram, FaTwitter, FaStar } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

export default function SearchResults() {
  const { user, saveAuth, clearAuth } = useAuth();
  const isLoggedIn = !!user;

  const navigate = useNavigate();
  const location = useLocation();

  // UI states
  const [showProfile, setShowProfile] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Search states
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredFoods, setFilteredFoods] = useState([]);

  // Read query param on mount
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get("q") || "";
    setSearchQuery(q);

    if (q.trim() !== "") {
      fetchFoods(q);
    }
  }, [location.search]);

  const fetchFoods = async (query) => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/foods/search?q=${encodeURIComponent(query)}`
      );
      setFilteredFoods(res.data);
    } catch (err) {
      console.error("Error fetching foods:", err);
      setFilteredFoods([]);
    }
  };

  // Carousel auto-scroll (same as homepage)
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % 5);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSearchKey = (e) => {
    if (e.key === "Enter") {
      const trimmedQuery = searchQuery.trim();
      if (!trimmedQuery) return;

      // Update URL and fetch new results
      navigate(`/search?q=${encodeURIComponent(trimmedQuery)}`);
      fetchFoods(trimmedQuery);
    }
  };

  const handleLogout = () => {
    clearAuth();
    setShowProfile(false);
  };

  return (
    <div className="font-poppins bg-orange-50 min-h-screen flex flex-col">
      {/* Header */}
      <header className="flex justify-between items-center px-6 py-4 shadow bg-white sticky top-0 z-50">
        <h1
          className="text-2xl font-bold text-orange-600 cursor-pointer"
          onClick={() => navigate("/")}
        >
          Le-Break
        </h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center border rounded-full px-3 py-1 bg-gray-100">
            <FaSearch className="text-gray-500" />
            <input
              type="text"
              placeholder="Search for food..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKey}
              className="search-input w-full max-w-md px-4 py-2 border rounded-lg shadow focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
          {!isLoggedIn ? (
            <></>
          ) : (
            <div className="flex items-center gap-4">
              <FaShoppingCart className="text-2xl text-orange-600 cursor-pointer" />
              <div className="relative">
                <FaUserCircle
                  className="text-3xl text-orange-600 cursor-pointer"
                  onClick={() => setShowProfile(!showProfile)}
                />
                {showProfile && user && (
                  <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-lg p-4 z-50">
                    <p className="font-semibold">{user.name}</p>
                    <p className="text-sm text-gray-500">{user.email}</p>
                    <p className="text-sm mt-2">
                      Points: <b>{typeof user.points === "number" ? user.points : 0}</b>
                    </p>
                    <button
                      onClick={handleLogout}
                      className="mt-3 w-full px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Navigation */}
      <nav className="flex justify-center gap-8 bg-yellow-200 py-3 font-medium text-gray-700">
        <span
          className="hover:text-orange-600 cursor-pointer"
          onClick={() => navigate("/")}
        >
          Home
        </span>
        <span className="hover:text-orange-600">Menu</span>
        <span className="hover:text-orange-600">Timings & About Us</span>
        <span className="hover:text-orange-600">Deals</span>
      </nav>

      {/* Food Section (Search Results) */}
      <section id="search-results" className="px-6 py-12 flex-1">
        <h3 className="text-3xl font-bold text-center text-orange-700 mb-8">
          Search Results
        </h3>
        {filteredFoods.length === 0 ? (
          <p className="text-center text-gray-500">No foods found.</p>
        ) : (
          <div className="grid gap-8 grid-cols-1 md:grid-cols-3">
            {filteredFoods.map((food) => (
              <div
                key={food._id}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:scale-105 transition"
              >
                <img
                  src={food.image}
                  alt={food.name}
                  className="w-full h-42 object-cover"
                />
                <div className="p-4">
                  <h4 className="font-bold text-lg">{food.name}</h4>
                  <p className="text-sm text-gray-500">{food.description}</p>
                  <p className="text-orange-600 font-semibold mt-1">
                    ₹{food.price}
                  </p>
                  <div className="flex items-center text-yellow-500">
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
                    <span className="ml-2 text-sm text-gray-600">
                      {food.rating || 0}
                    </span>
                  </div>
                  <button className="mt-4 w-full py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition">
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Footer (same as homepage) */}
      <footer className="bg-orange-100 mt-auto px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h5 className="font-bold mb-2">Quick Links</h5>
            <ul className="space-y-1 text-gray-600">
              <li><span onClick={() => navigate("/")} className="cursor-pointer hover:underline">Home</span></li>
              <li><span className="hover:underline">Menu</span></li>
              <li><span className="hover:underline">About</span></li>
              <li><span className="hover:underline">Deals</span></li>
              <li><span className="hover:underline">Contact Us</span></li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold mb-2">Contact Info</h5>
            <p className="text-gray-600">📧 lebreak@college.com</p>
            <p className="text-gray-600">📞 +91 98765 43210</p>
            <p className="text-gray-600">📍 XYZ College Campus</p>
          </div>
          <div>
            <h5 className="font-bold mb-2">Follow Us</h5>
            <div className="flex gap-4 text-orange-600">
              <FaInstagram />
              <FaFacebook />
              <FaTwitter />
            </div>
          </div>
          <div>
            <h5 className="font-bold mb-2">Legal</h5>
            <ul className="space-y-1 text-gray-600">
              <li><span className="hover:underline">Terms & Conditions</span></li>
              <li><span className="hover:underline">Privacy Policy</span></li>
            </ul>
          </div>
        </div>
        <div className="text-center mt-6 text-gray-500 text-sm">
          © {new Date().getFullYear()} Le-Break. All Rights Reserved.
        </div>
      </footer>
    </div>
  );
}
