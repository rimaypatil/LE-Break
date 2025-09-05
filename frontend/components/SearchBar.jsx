import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function SearchBar() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (query.length > 0) {
        try {
          const res = await fetch(`http://localhost:5000/api/foods/search?q=${query}`);
          const data = await res.json();
          setSuggestions(data);
        } catch (error) {
          console.error(error);
        }
      } else {
        setSuggestions([]);
      }
    };

    const debounce = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(debounce);
  }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search/${query}`);
    }
  };

  return (
    <div className="search-bar" style={{ position: "relative" }}>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={query}
          placeholder="Search food..."
          onChange={(e) => setQuery(e.target.value)}
        />
      </form>

      {suggestions.length > 0 && (
        <ul
          style={{
            position: "absolute",
            background: "#fff",
            listStyle: "none",
            padding: "10px",
            width: "100%",
            border: "1px solid #ccc",
            marginTop: "5px",
            zIndex: 10
          }}
        >
          {suggestions.map((food) => (
            <li
              key={food._id}
              style={{ padding: "5px", cursor: "pointer" }}
              onClick={() => navigate(`/search/${food.name}`)}
            >
              {food.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default SearchBar;
