import { useNavigate, useOutletContext } from "react-router-dom";
import CfiEnvironment from "../components/CfiEnvironment";

function Landing() {
  const navigate = useNavigate();
  const { clubs } = useOutletContext();

  return (
    <main className="landing">
      <CfiEnvironment onNavigate={navigate} clubs={clubs} />
    </main>
  );
}

export default Landing;
