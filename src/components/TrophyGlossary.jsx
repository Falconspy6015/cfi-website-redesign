import { useEffect, useState } from "react";

function TrophyGlossary({ onClose, selectedTrophyId = 1 }) {
  
  const trophies = [
    {
      id: 1,
      title: "Best Design  ",
      team: "Team Chetak",
      category: "Club",
      year: "Mar 2023",
      description:
        "Awarded for the best overall performance across all technical events, showcasing our commitment to innovation, teamwork and excellence.",
    },
    {
      id: 2,
      title: "Best Autonomous System",
      team: "e-Yantra Nationals 2022",
      category: "Robotics",
      year: "2022",
      description:
        "Recognition for outstanding autonomous robotic system design and performance.",
    },
    {
      id: 3,
      title: "Innovation Award",
      team: "Smart India Hackathon 2022",
      category: "Software",
      year: "2022",
      description:
        "Recognition for an innovative technical solution developed through CFI.",
    },
    {
      id: 4,
      title: "1st Place    ",
      team: "AUVSI SUAS Competition",
      category: "Aerial",
      year: "2022",
      description:
        "Recognition for outstanding performance in the AUVSI SUAS competition.",
    },
    {
      id: 5,
      title: "Overall Champions    ",
      team: "Robocon India 2023",
      category: "Robotics",
      year: "2023",
      description:
        "Overall championship recognition at Robocon India.",
    },
  ];

  const [selectedTrophy, setSelectedTrophy] = useState(
    trophies.find((trophy) => trophy.id === selectedTrophyId) || trophies[0]
  );
  useEffect(() => {
    setSelectedTrophy(trophies.find((trophy) => trophy.id === selectedTrophyId) || trophies[0]);
  }, [selectedTrophyId]);
  const [filter, setFilter] = useState("All");

  const filteredTrophies =
    filter === "All"
      ? trophies
      : trophies.filter((trophy) => trophy.category === filter);

  return (
    <div className="trophy-glossary">
      
      {/* TOP HUD */}
      <div className="trophy-glossary-topbar">
        
        <div className="trophy-glossary-heading">
          
          <button
            type="button"
            className="key-box trophy-close-key"
            onClick={onClose}
            aria-label="Close trophy glossary"
            title="Close glossary"
          >E</button>

          <div>
            <strong>Trophy Glossary</strong>
            <small>
              Explore our journey, one achievement at a time.
            </small>
          </div>
        </div>

        
      </div>

      {/* LEFT SIDE */}
      <aside className="trophy-filters">

        <button
          className={filter === "All" ? "active" : ""}
          onClick={() => setFilter("All")}
        >
          <span>🏆</span>
          ALL TROPHIES
        </button>

        <button
          className={filter === "Club" ? "active" : ""}
          onClick={() => setFilter("Club")}
        >
          <span>♟</span>
          CLUB ACHIEVEMENTS
        </button>

        <button
          className={filter === "Robotics" ? "active" : ""}
          onClick={() => setFilter("Robotics")}
        >
          <span>♟</span>
          COMPETITION TEAMS
        </button>

        <div className="filter-divider" />

        <div className="filter-quote">
          SAME
          <br />
          PEOPLE.
          <br />
          BIGGER
          <br />
          POSSIBILITIES.
        </div>

      </aside>

      {/* RIGHT SIDE */}
      <aside className="trophy-list">

        <div className="trophy-list-header">
          <h2>TROPHY GLOSSARY</h2>
          <p>Click on a trophy to learn more</p>
        </div>

        {filteredTrophies.map((trophy) => (
          <button
            key={trophy.id}
            className={
              selectedTrophy.id === trophy.id
                ? "trophy-list-item selected"
                : "trophy-list-item"
            }
            onClick={() => setSelectedTrophy(trophy)}
          >
            <span className="trophy-number">
              {trophy.id}
            </span>

            <span className="trophy-list-info">
              <strong>{trophy.title}</strong>
              <small>{trophy.team}</small>
            </span>

            <span className="trophy-category">
              {trophy.category}
            </span>
          </button>
        ))}

      </aside>

      {/* BOTTOM SELECTED TROPHY */}
      <div className="selected-trophy-panel">

        <div className="selected-trophy-image">
          <span>TROPHY</span>
        </div>

        <div className="selected-trophy-info">

          <h2>{selectedTrophy.title}</h2>

          <div className="selected-trophy-team">
            {selectedTrophy.team}
          </div>

          <p>
            {selectedTrophy.description}
          </p>

          <div className="selected-trophy-meta">
            <span>{selectedTrophy.year}</span>
            <span>{selectedTrophy.category}</span>
          </div>

        </div>

      </div>

    </div>
  );
}

export default TrophyGlossary;