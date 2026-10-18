import { useNavigate } from "react-router-dom";
import CfiEnvironment from "../components/CfiEnvironment";

function Landing() {
  const navigate = useNavigate();

  return (
    <main className="landing">
      <CfiEnvironment onNavigate={navigate} />
    </main>
  );
}

export default Landing;