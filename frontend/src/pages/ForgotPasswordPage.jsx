import { useState } from "react";
import axios from "axios";

const ForgotPasswordPage = () => {
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/api/auth/forgot-password", { emailOrPhone });
      setMsg(res.data.message);
    } catch (err) {
      setMsg(err.response.data.message);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-orange-50">
      <form onSubmit={handleSubmit} className="bg-white p-6 shadow-md rounded-xl w-96">
        <h2 className="text-xl font-bold mb-4">Forgot Password</h2>
        <input
          type="text"
          placeholder="Enter Email or Phone"
          value={emailOrPhone}
          onChange={(e) => setEmailOrPhone(e.target.value)}
          className="w-full border p-2 mb-3 rounded"
        />
        <button className="bg-orange-500 text-white w-full py-2 rounded hover:bg-orange-600">
          Send Reset Link
        </button>
        {msg && <p className="text-center mt-2 text-sm text-red-500">{msg}</p>}
      </form>
    </div>
  );
};

export default ForgotPasswordPage;
