import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import SearchResultsPage from "./pages/SearchResultsPage";
import SearchResults from "./pages/SearchResults";
import FoodDetails from "./pages/FoodDetails";





function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Homepage */}
          <Route path="/" element={<HomePage />} />

          {/* Forgot Password Page */}
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Reset Password Page with token from email */}
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

          <Route path="/search" element={<SearchResults />} />
            <Route path="/food/:id" element={<FoodDetails />} />
       

        </Routes>
      </div>
    </Router>
  );
}

export default App;