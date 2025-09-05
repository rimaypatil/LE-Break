import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`http://localhost:5000/api/auth/reset-password/${token}`, { password: newPassword });
      setMsg("Password updated successfully! Redirecting...");
      setTimeout(() => navigate("/"), 2000); // small delay to show success
    } catch (err) {
      setMsg(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-orange-50">
      <form onSubmit={handleSubmit} className="bg-white p-6 shadow-md rounded-xl w-96">
        <h2 className="text-xl font-bold mb-4">Reset Password</h2>
        <input
          type="password"
          placeholder="Enter New Password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full border p-2 mb-3 rounded"
        />
        <button className="bg-green-500 text-white w-full py-2 rounded hover:bg-green-600">
          Update Password
        </button>
        {msg && <p className="text-center mt-2 text-sm text-red-500">{msg}</p>}
      </form>
    </div>
  );
};

export default ResetPasswordPage;
