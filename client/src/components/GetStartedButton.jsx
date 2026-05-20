import { useNavigate } from "react-router-dom";

function GetStartedButton() {
  const navigate = useNavigate();

  return (
    <button
      className="bg-purple-600 hover:bg-purple-700 px-5 py-2 rounded-lg"
      onClick={() => navigate("/login")}
    >
      Get Started
    </button>
  );
}

export default GetStartedButton;

