import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const ProfessionalForm = () => {
  const navigate = useNavigate();

  useEffect(() => {
    navigate("/professionals", { replace: true });
  }, [navigate]);

  return null;
};

export default ProfessionalForm;
