
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ExperienceImageSlot from "../../components/ExperienceImageSlot";
import BrandLogo from "../../components/BrandLogo";
import "./AbhiyaanGlossary.css";

const teams = [
  {
    name: "Abhiyaan",
    logoImage: null,
    subtitle: "Autonomous Systems",
    icon: "⌘",
    description:
      "A multidisciplinary team building intelligent, robust and safe ground-navigation systems, from autonomous vehicles to planetary rovers.",
    inception: "Autonomous ground robotics",
    whatWeDo: [
      "Autonomous navigation",
      "Robotics software and control",
      "Simulation and real-world testing",
      "UAV and UGV coordination",
    ],
    activities: [],
    achievements: [
      "Won the Grand Lescoe Trophy and placed 2nd overall at IGVC 2019.",
      "Qualified for the first round of the 2020 Indy Autonomous Challenge as one of five Asian teams.",
      "Reached the final 30 teams at KPIT Sparkle from a field of 30,000+ teams.",
    ],
    competitions: [],
    contactEmail: "abhiyaan@smail.iitm.ac.in",
    website: "https://cfi.iitm.ac.in/competition-teams/team-abhiyaan",
    projects: [
      {
        name: "BOLT",
        description: "A driverless campus-shuttle proof of concept, demonstrated with the IIT Madras Director as a passenger.",
      },
      {
        name: "MACRo",
        description: "Martian Autonomous Core-sampling Rover, developed with IIT Madras’s ExTeM research group to drill and collect core samples.",
      },
      {
        name: "Septentrio Mosaic X5 ROS driver",
        description: "An open-source ROS driver for the GNSS module.",
      },
    ],
  },
  {
    name: "Anveshak",
    logoImage: null,
    subtitle: "Martian Exploration Robotics",
    icon: "⚙",
    description:
      "A 30+ member robotics team designing all-terrain rovers for planetary exploration, with a focus on Mars missions.",
    inception: "Founded around 2016 to build Mars-exploration rovers",
    whatWeDo: [
      "Robot design",
      "Motion planning",
      "Control systems",
    ],
    activities: [],
    achievements: [
      "Won 1st prize at the Indian Rover Challenge in 2019 and 5th prize in 2020.",
      "Placed in the global top 12 at the University Rover Challenge 2019, among 84+ teams.",
      "Placed 12th at the European Rover Challenge.",
    ],
    competitions: [],
    contactEmail: "teamanveshak@smail.iitm.ac.in",
    website: "https://cfi.iitm.ac.in/competition-teams/team-anveshak",
    projects: [{ name: "Dora rover", description: "A modular all-terrain rover with a wider base, expanded robotic-arm workspace and onboard science laboratory for in-situ soil analysis." }],
  },
  {
    name: "Agnirath",
    logoImage: null,
    subtitle: "Solar Vehicle Engineering",
    icon: "✦",
    description:
      "A 45-member team developing solar-powered cars and sustainable vehicle technology for international solar challenges.",
    inception: "Founded in 2021 to develop solar vehicle technology",
    whatWeDo: [
      "Battery Management Systems",
      "Power Electronics",
      "Solar Vehicle Design",
    ],
    activities: [],
    achievements: ["Built a proof-of-concept prototype to validate the design and manufacturing approach for its solar car."],
    competitions: [],
    contactEmail: "agnirath@smail.iitm.ac.in",
    website: "https://cfi.iitm.ac.in/competition-teams/team-agnirath",
    projects: [{ name: "AARUSH", description: "A solar car developed for the Bridgestone World Solar Challenge." }],
  },
  {
    name: "Abhyuday",
    logoImage: null,
    subtitle: "Sounding rockets & spaceflight",
    icon: "▦",
    description:
      "A student rocketry team building sounding rockets and competing in international spaceflight challenges.",
    inception: "Formed during the pandemic; formerly known as Aether",
    whatWeDo: [
      "Sounding-rocket design and flight testing",
      "Propulsion, avionics and recovery systems",
      "CanSat development and spaceflight competitions",
    ],
    activities: [],
    achievements: ["First rocketry team from an IIT to qualify for the Spaceport America Cup (2022).", "Successfully launched and recovered CHETAK-1 at the 2023 Spaceport America Cup, reaching about 10,000 feet."],
    competitions: [],
    contactEmail: "abhyudayiitm@smail.iitm.ac.in",
    website: "https://cfi.iitm.ac.in/competition-teams/team-abhyuday",
    projects: [{ name: "CHETAK-1", description: "A sounding rocket flown in the 10K COTS motor challenge at Spaceport America Cup 2023." }],
  },
  {
    name: "Avishkar",
    logoImage: null,
    subtitle: "Hyperloop Team",
    icon: "∞",
    description:
      "A 70+ member team developing sustainable Hyperloop pod and track technologies for next-generation transport.",
    inception: "Hyperloop vehicle and infrastructure engineering",
    whatWeDo: [
      "Vehicle design and fabrication",
      "Propulsion and control systems",
      "Electronics and embedded systems",
      "Testing and system integration",
    ],
    activities: [],
    achievements: ["Reached the global top five in Electrical, Traction and Complete Pod categories at European Hyperloop Week 2022.", "Won the Most Scalable Design Award at European Hyperloop Week 2021.", "Reached the top 10 at the SpaceX Pod Competition."],
    competitions: [],
    contactEmail: "avishkarhyperloop@smail.iitm.ac.in",
    website: "https://cfi.iitm.ac.in/competition-teams/team-avishkar-hyperloop",
    projects: [{ name: "Pod 5.0", description: "A levitation-capable pod with contactless propulsion and braking, designed for the team’s custom track." }, { name: "Hyperloop test facility", description: "A student-led vacuum-tube testing facility planned at IIT Madras’s Discovery Campus." }],
  },
  {
    name: "Raftaar",
    logoImage: null,
    subtitle: "Formula Racing Team",
    icon: "⌘",
    description:
      "A 50-member Formula Student team designing and building race cars, with a focus on automotive engineering and motorsport.",
    inception: "Formula student motorsport",
    whatWeDo: [
      "Vehicle design and fabrication",
      "Powertrain and electronics",
      "Vehicle dynamics",
      "Testing and race engineering",
    ],
    activities: [],
    achievements: ["Placed 3rd overall in the electric category at Formula Bharat 2023 with its first electric car.", "Won the 2021 Formula Bharat combustion overall championship and Engineering Design Event.", "Won the 2021 Formula Bharat Virtuals electric overall championship and Engineering Design Event."],
    competitions: [],
    contactEmail: "raftar@smail.iitm.ac.in",
    website: "https://cfi.iitm.ac.in/competition-teams/raftar-formula-racing",
    projects: [{ name: "RFR23", description: "The team’s first electric Formula Student car, entered at Formula Bharat 2023." }, { name: "Electric powertrain", description: "An in-house electric powertrain and EV testbed development effort." }],
  },
];

const TEAM_CONFIG = {
  Abhiyaan: {
    accent: "#f3d51e",
    accentText: "#17150a",
    selected: "Abhiyaan",
    order: [
      "Abhiyaan",
      "Anveshak",
      "Agnirath",
      "Abhyuday",
      "Avishkar",
      "Raftaar",
    ],
  },

  Anveshak: {
    accent: "#f07824",
    accentText: "#211207",
    selected: "Anveshak",
    order: [
      "Anveshak",
      "Abhiyaan",
      "Avishkar",
      "Abhyuday",
      "Raftaar",
      "Agnirath",
    ],
  },

  Abhyuday: {
    accent: "#e65332",
    accentText: "#ffffff",
    selected: "Abhyuday",
    order: [
      "Abhyuday",
      "Avishkar",
      "Anveshak",
      "Abhiyaan",
      "Raftaar",
      "Agnirath",
    ],
  },

  Avishkar: {
    accent: "#00a88f",
    accentText: "#041713",
    selected: "Avishkar",
    order: [
      "Avishkar",
      "Abhyuday",
      "Anveshak",
      "Abhiyaan",
      "Raftaar",
      "Agnirath",
    ],
  },

  Raftaar: {
    accent: "#83bd55",
    accentText: "#10190a",
    selected: "Raftaar",
    order: [
      "Raftaar",
      "Anveshak",
      "Abhiyaan",
      "Avishkar",
      "Abhyuday",
      "Agnirath",
    ],
  },

  Agnirath: {
    accent: "#7c9cff",
    accentText: "#101629",
    selected: "Agnirath",
    order: [
      "Agnirath",
      "Abhiyaan",
      "Anveshak",
      "Avishkar",
      "Abhyuday",
      "Raftaar",
    ],
  },
};

const tabs = [
  "What We Do",
  "Achievements",
  "Notable Projects",
  "Contact",
];

const TEAM_ROUTES = {
  Abhiyaan: "/teams/Abhiyaan",
  Anveshak: "/teams/Anveshak",
  Agnirath: "/teams/Agnirath",
  Abhyuday: "/teams/Abhudhay",
  Avishkar: "/teams/Avishkar",
  Raftaar: "/teams/Raftaar",
};

function AbhiyaanGlossary({
  onClose,
  currentTeam = "Abhiyaan",
}) {
  const navigate = useNavigate();

  const teamKey = currentTeam === "Abhudhay" ? "Abhyuday" : currentTeam;
  const config = TEAM_CONFIG[teamKey] ?? TEAM_CONFIG.Abhiyaan;

  const [selectedName, setSelectedName] = useState(
    config.selected
  );

  const [activeTab, setActiveTab] = useState("What We Do");

  // Update the initial team if the parent changes the route
  // without unmounting this component.
  useEffect(() => {
    setSelectedName(config.selected);
    setActiveTab("What We Do");
  }, [currentTeam]);

  const team =
    teams.find((item) => item.name === selectedName) ??
    teams[0];

  const orderedTeams = config.order
    .map((name) => teams.find((item) => item.name === name))
    .filter(Boolean);

  const renderList = (items = [], emptyMessage = "Details will be added here.") => {
    if (!items.length) {
      return <p>{emptyMessage}</p>;
    }

    return (
      <ul>
        {items.map((item, index) => (
          <li key={`${index}-${item}`}>{item}</li>
        ))}
      </ul>
    );
  };

  const renderProjects = () => {
    if (!team.projects.length) {
      return <p>Project information coming soon.</p>;
    }

    return team.projects.map((project) => (
      <div className="ab-project" key={project.name}>
        <strong>{project.name}</strong>
        <p>{project.description}</p>
      </div>
    ));
  };

  const renderCard = (heading, content, className = "") => (
    <article
      className={`ab-info-card ${className}`.trim()}
      key={heading}
    >
      <h3>{heading}</h3>
      {content}
    </article>
  );

  const renderContact = () => (
    team.contactEmail || team.email || team.website ? (
      <div className="club-contact-details">
        {(team.contactEmail || team.email) && <a href={`mailto:${team.contactEmail || team.email}`}><small>EMAIL</small><strong>{team.contactEmail || team.email}</strong></a>}
        {team.website && <a className="website-visit-button" href={team.website.url || team.website} target="_blank" rel="noreferrer"><span>Visit {team.name}</span><span aria-hidden="true">↗</span></a>}
      </div>
    ) : <p>Contact information will be added here.</p>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case "What We Do":
        return (
          <>
            {renderCard("INCEPTION", <><h2>{team.inception}</h2><p>{team.description}</p></>)}
            {renderCard("WHAT WE DO", renderList(team.whatWeDo))}
            {renderCard("FLAGSHIP ACTIVITIES", renderList(team.activities || [], "Flagship activity details will be added here."))}
          </>
        );

      case "Achievements":
        return <>
          {renderCard("ACHIEVEMENTS", renderList([...team.achievements, ...team.competitions]))}
          {renderCard("ACHIEVEMENT IMAGE", <ExperienceImageSlot title={`${team.name} achievements`} image={team.achievementImage} symbol="✦" />, "experience-image-card")}
        </>;

      case "Notable Projects":
        return <>
          {renderCard("NOTABLE PROJECTS", renderProjects(), "ab-projects-card")}
          {renderCard("PROJECT IMAGE", <ExperienceImageSlot title={`${team.name} projects`} image={team.projectImage} symbol="⌘" />, "experience-image-card")}
        </>;

      case "Contact":
        return <>
          {renderCard("CONTACT THE TEAM", renderContact())}
          {renderCard("GROUP PHOTO", <ExperienceImageSlot title={`Meet ${team.name}`} image={team.groupPhoto} symbol="◉" />, "experience-image-card")}
        </>;

      default:
        return renderCard("WHAT WE DO", renderList(team.whatWeDo));
    }
  };

  const openTeam = (name) => {
    const route = TEAM_ROUTES[name];

    if (!route) return;

    // Switch directly to the destination team page.
    navigate(route);
  };

  return (
    <section
      className="ab-glossary"
      role="dialog"
      aria-modal="true"
      aria-label="Team glossary"
      style={{
        "--team-accent": config.accent,
        "--team-accent-text": config.accentText,
      }}
    >
      <div className="ab-glossary-body">
        <main className="ab-team-detail">
          <div className="ab-team-hero">
            <div className="ab-team-title">
              <BrandLogo name={team.name} image={team.logoImage} variant="heading" />

              <div>
                <h1>{team.name}</h1>
                <p>{team.subtitle.toUpperCase()}</p>
              </div>
            </div>

            <p className="ab-team-description">
              {team.description}
            </p>
          </div>

          <nav
            className="ab-team-tabs"
            aria-label="Team information"
          >
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                className={
                  activeTab === tab ? "active" : ""
                }
                aria-pressed={activeTab === tab}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </nav>

          <div className="ab-team-content" key={activeTab}>
            {renderTabContent()}
          </div>

          <footer className="ab-glossary-footer">
            <span>
              {team.name} · {team.subtitle}
            </span>
          </footer>
        </main>

        <aside className="ab-team-sidebar">
          <h2> COMPETITION TEAMS</h2>

          <div className="ab-team-list">
            {orderedTeams.map((item) => (
              <button
                key={item.name}
                type="button"
                className={`ab-team-option ${
                  selectedName === item.name
                    ? "selected"
                    : ""
                }`}
                aria-current={
                  selectedName === item.name
                    ? "page"
                    : undefined
                }
                onClick={() => openTeam(item.name)}
              >
                <BrandLogo name={item.name} image={item.logoImage} />

                <span className="ab-team-option-text">
                  <strong>{item.name}</strong>
                  <small>{item.subtitle}</small>
                </span>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}

export default AbhiyaanGlossary;
