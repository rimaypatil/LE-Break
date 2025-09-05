// SearchResultsPage.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

const SearchResultsPage = () => {
  const { query } = useParams(); // get the query from URL
  const [results, setResults] = useState([]);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/foods/search?q=${query}`);
        setResults(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    if (query) fetchResults();
  }, [query]);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Search Results for "{query}"</h2>
      {results.length === 0 ? (
        <p>No results found.</p>
      ) : (
        <div className="grid gap-6 grid-cols-1 md:grid-cols-3">
          {results.map((food) => (
            <div key={food._id} className="bg-white rounded-lg shadow p-4">
              <img src={food.image} alt={food.name} className="w-full h-36 object-cover mb-2" />
              <h4 className="font-bold">{food.name}</h4>
              <p>{food.description}</p>
              <p className="text-orange-600 font-semibold">₹{food.price}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchResultsPage;
