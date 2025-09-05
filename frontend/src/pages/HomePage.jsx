import React, { useEffect, useState } from "react";
import {
  FaSearch,
  FaUserCircle,
  FaFacebook,
  FaInstagram,
  FaTwitter,
  FaStar,
  FaShoppingCart,
} from "react-icons/fa";
import { Link, useNavigate, useLocation } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

export default function HomePage() {
  const { user, saveAuth, clearAuth } = useAuth();
  const isLoggedIn = !!user;

  const navigate = useNavigate();
  const location = useLocation();

  // UI states
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  // OTP modal
  const [showOtp, setShowOtp] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [tempUserId, setTempUserId] = useState(null);
  const [otpMode, setOtpMode] = useState("signup");

  // Forms
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [signupData, setSignupData] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
  });

 // Foods &  search
  const [foods, setFoods] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredFoods, setFilteredFoods] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Auto-scroll hero
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % 5);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Fetch all foods
  useEffect(() => {
    const fetchFoods = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/foods");
        setFoods(res.data);
        setFilteredFoods(res.data);
      } catch (err) {
        console.error("Error fetching foods:", err);
      }
    };
    fetchFoods();
  }, []);

  // Handle Enter search
  const handleSearch = (e) => {
  if (e.key === "Enter") {
    const trimmedQuery = searchQuery.trim();
    if (!trimmedQuery) return;
    navigate(`/search?q=${encodeURIComponent(trimmedQuery)}`);
  }
};

  const fetchSearchResults = async (query) => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/foods/search?q=${encodeURIComponent(query)}`
      );
      setFilteredFoods(res.data);
    } catch (err) {
      console.error("Error searching foods:", err);
    }
  };

  // Reset search if query param changes (optional)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get("q");
    if (q) {
      setSearchQuery(q);
      setShowSearchResults(true);
      fetchSearchResults(q);
    }
  }, [location.search]);

  // Digit-only phone input
  const handlePhoneChange = (e) => {
    let v = e.target.value.replace(/\D/g, "");
    if (v.length > 10) v = v.slice(0, 10);
    setSignupData({ ...signupData, phone: v });
  };

  const handleLogout = () => {
    clearAuth();
    setShowProfile(false);
  };

  const handleSignup = async () => {
    try {
      if (!/^\d{10}$/.test(signupData.phone)) {
        alert("Phone number must be exactly 10 digits.");
        return;
      }
      const { data } = await api.post("/api/auth/signup", signupData);
      setTempUserId(data.tempUserId);
      setOtpMode("signup");
      setShowSignup(false);
      setShowOtp(true);
    } catch (err) {
      alert(err.response?.data?.message || "Signup failed");
    }
  };

  const handleLogin = async () => {
    try {
      const { data } = await api.post("/api/auth/login", loginData);
      setTempUserId(data.tempUserId);
      setOtpMode("login");
      setShowLogin(false);
      setShowOtp(true);
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  };

  const handleVerifyOtp = async () => {
    try {
      if (!tempUserId) return;
      const url =
        otpMode === "signup" ? "/api/auth/verify-otp" : "/api/auth/verify-login-otp";
      const { data } = await api.post(url, { userId: tempUserId, code: otpCode });
      saveAuth(data.token, data.user);
      setShowOtp(false);
      setOtpCode("");
      setTempUserId(null);
      setOtpMode("signup");
    } catch (err) {
      alert(err.response?.data?.message || "OTP verification failed");
    }
  };

  const resendOtp = async () => {
    try {
      if (!tempUserId) return;
      await api.post("/api/auth/resend-otp", { userId: tempUserId });
      alert("OTP resent");
    } catch {
      alert("Failed to resend OTP");
    }
  };
  return (
    <div className="font-poppins bg-orange-50 min-h-screen flex flex-col">
      {/* Header */}
      <header className="flex justify-between items-center px-6 py-4 shadow bg-white sticky top-0 z-50">
        <a href="/" className="flex items-center">
    <img 
      src="Cream_and_Brown_Modern_Coffee_Shop_Logo[1].png" 
      alt="LE-Break Logo" 
      className="h-20 w-auto object-contain"
    />
  </a>
        <div className="flex items-center gap-4">
                  <div className="flex items-center border rounded-full px-3 py-1 bg-gray-100">
                    <FaSearch className="text-gray-500" />
                    <input
                      type="text"
                      placeholder="Search for food..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={handleSearch}
                      className="search-input w-full max-w-md px-4 py-2 border rounded-lg shadow focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

          {!isLoggedIn ? (
            <>
              <button
                onClick={() => setShowLogin(true)}
                className="px-4 py-1 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
              >
                Login
              </button>
              <button
                onClick={() => setShowSignup(true)}
                className="px-4 py-1 border border-orange-500 text-orange-500 rounded-lg hover:bg-orange-500 hover:text-white transition"
              >
                Signup
              </button>
            </>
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
                    <a href="#" className="block mt-2 text-orange-600 hover:underline">
                      Order History
                    </a>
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
        <a href="#" className="hover:text-orange-600">Home</a>
        <a href="#menu" className="hover:text-orange-600">Menu</a>
        <a href="#about" className="hover:text-orange-600">Timings & About Us</a>
        <a href="#deals" className="hover:text-orange-600">Deals</a>
      </nav>

      {/* Hero */}
      <section className="relative text-center py-16 bg-gradient-to-r from-orange-100 to-yellow-100">
        <h2 className="text-4xl md:text-6xl font-bold text-orange-700">Welcome to Le-Break</h2>
        <p className="mt-4 text-lg md:text-xl text-gray-700">
          Skip the queue, savor your break!
        </p>
        <button
          onClick={() => document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" })}
          className="mt-6 px-6 py-3 bg-orange-500 text-white text-lg rounded-full hover:bg-orange-600 transition"
        >
          Order Now
        </button>

        {/* Carousel */}
        <div className="relative mt-10 w-11/12 md:w-3/4 mx-auto overflow-hidden rounded-2xl shadow-lg">
          <div
            className="flex transition-transform duration-700 ease-in-out"
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {[
              "/Screenshot 2025-08-17 183321.png",
              "/Screenshot 2025-08-17 183231.png",
              "/Screenshot 2025-08-17 182649.png",
              "/Screenshot 2025-08-17 182542.png",
              "/Screenshot 2025-08-17 181037.png",
            ].map((img, index) => (
              <img
                key={index}
                src={img}
                alt={`Hero ${index + 1}`}
                className="w-full flex-shrink-0 object-cover"
              />
            ))}
          </div>

          {/* Dots */}
          <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 flex gap-2">
            {[0, 1, 2, 3, 4].map((idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`w-3 h-3 rounded-full ${
                  currentIndex === idx ? "bg-orange-500" : "bg-gray-300"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

   {/* --------------------- FOOD SECTION --------------------- */}
<section id="menu" className="px-6 py-12">
  <h3 className="text-3xl font-bold text-center text-orange-700 mb-8">
    {showSearchResults ? "Search Results" : "Our Menu"}
  </h3>

  <div className="grid gap-8 grid-cols-1 md:grid-cols-3">
    {(showSearchResults ? filteredFoods : foods).map((food) => (
      <Link
        to={`/food/${food._id}`}
        key={food._id}
        className="bg-white rounded-2xl shadow-lg overflow-hidden hover:scale-105 transition block"
      >
        <img
          src={food.image}
          alt={food.name}
          className="w-full h-42 object-cover"
        />
        <div className="p-4">
          <h4 className="font-bold text-lg">{food.name}</h4>
          <p className="text-sm text-gray-500">{food.description}</p>
          <p className="text-orange-600 font-semibold mt-1">₹{food.price}</p>

          {/* Ratings */}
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

          {/* Button (you can remove this if you want Add to Cart only on detail page) */}
          <button
            className="mt-4 w-full py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
            onClick={(e) => {
              e.preventDefault(); // stop navigation when clicking
              console.log("Add to Cart clicked", food._id);
            }}
          >
            Add to Cart
          </button>
        </div>
      </Link>
    ))}
  </div>
</section>

      {/* Footer */}
      <footer className="bg-orange-100 mt-auto px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h5 className="font-bold mb-2">Quick Links</h5>
            <ul className="space-y-1 text-gray-600">
              <li><a href="#">Home</a></li>
              <li><a href="#menu">Menu</a></li>
              <li><a href="#about">About</a></li>
              <li><a href="#deals">Deals</a></li>
              <li><a href="#">Contact Us</a></li>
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
              <li><a href="#">Terms & Conditions</a></li>
              <li><a href="#">Privacy Policy</a></li>
            </ul>
          </div>
        </div>
        <div className="text-center mt-6 text-gray-500 text-sm">
          © {new Date().getFullYear()} Le-Break. All Rights Reserved.
        </div>
      </footer>

      {/* Login Modal */}
      {showLogin && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-2xl p-6 w-80 relative">
            <h3 className="text-xl font-bold mb-4">Login</h3>
            <input
              type="email"
              placeholder="Email"
              value={loginData.email}
              onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
              className="w-full border p-2 mb-3 rounded"
            />
            <input
              type="password"
              placeholder="Password"
              value={loginData.password}
              onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
              className="w-full border p-2 mb-2 rounded"
            />
            {/* Forgot password link */}
           <Link
  to="/forgot-password"
  className="text-sm text-orange-600 hover:underline inline-block mb-3"
>
  Forgot password?
</Link>

            <button
              onClick={handleLogin}
              className="w-full py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
            >
              Login
            </button>
            <button
              onClick={() => setShowLogin(false)}
              className="absolute top-2 right-3 text-gray-600"
            >
              ✖
            </button>
          </div>
        </div>
      )}

      {/* Signup Modal */}
      {showSignup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-2xl p-6 w-80 relative">
            <h3 className="text-xl font-bold mb-4">Signup</h3>
            <input
              type="text"
              placeholder="Full Name"
              value={signupData.name}
              onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
              className="w-full border p-2 mb-3 rounded"
            />
            <input
              type="tel"
              placeholder="Phone No."
              value={signupData.phone}
              onChange={handlePhoneChange}
              inputMode="numeric"
              pattern="\d{10}"
              maxLength={10}
              className="w-full border p-2 mb-3 rounded"
            />
            <input
              type="email"
              placeholder="Email"
              value={signupData.email}
              onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
              className="w-full border p-2 mb-3 rounded"
            />
            <input
              type="password"
              placeholder="Password"
              value={signupData.password}
              onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
              className="w-full border p-2 mb-3 rounded"
            />

            <button
              onClick={handleSignup}
              className="w-full py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
            >
              Signup
            </button>
            <button
              onClick={() => setShowSignup(false)}
              className="absolute top-2 right-3 text-gray-600"
            >
              ✖
            </button>
          </div>
        </div>
      )}

      {/* OTP Modal */}
      {showOtp && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-2xl p-6 w-80 relative">
            <h3 className="text-xl font-bold mb-4">Enter OTP</h3>
            <p className="text-sm text-gray-600 mb-2">
              We’ve sent a 6-digit code. It expires in 5 minutes.
            </p>
            <input
              type="text"
              placeholder="Enter OTP"
              value={otpCode}
              onChange={(e) => {
                let v = e.target.value.replace(/\D/g, "");
                if (v.length > 6) v = v.slice(0, 6);
                setOtpCode(v);
              }}
              maxLength={6}
              className="w-full border p-2 mb-3 rounded text-center tracking-widest"
            />
            <div className="flex justify-between items-center mb-3">
              <button onClick={resendOtp} className="text-sm text-orange-600 hover:underline">
                Resend OTP
              </button>
            </div>
            <button
              onClick={handleVerifyOtp}
              className="w-full py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
            >
              Verify
            </button>
            <button onClick={() => setShowOtp(false)} className="absolute top-2 right-3 text-gray-600">
              ✖
            </button>
          </div>
        </div>
      )}
    </div>
  );
}



