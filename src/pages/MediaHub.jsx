import { useMemo, useState } from "react";
import mediaItems from "../data/mediaItems";
import "./MediaHub.css";

const filters = ["All stories", "Recent", "Events", "Projects", "Achievements"];

function MediaHub() {
  const [activeFilter, setActiveFilter] = useState("All stories");
  const visibleItems = useMemo(() => {
    const filtered = mediaItems.filter((item) => {
      if (activeFilter === "Recent") return item.year >= 2024;
      if (activeFilter === "All stories") return true;
      return item.category === activeFilter;
    });
    return [...filtered].sort((a, b) => b.year - a.year);
  }, [activeFilter]);

  return (
    <main className="media-hub">
      <header className="media-hub-heading">
        <span className="media-hub-eyebrow">CENTRE FOR INNOVATION · STORIES</span>
        <h1>CFI <span>Media</span></h1>
        <p>News, projects and milestones from across the CFI community.</p>
      </header>

      <nav className="media-hub-filters" aria-label="Filter media stories">
        {filters.map((filter) => (
          <button key={filter} type="button" className={activeFilter === filter ? "active" : ""} aria-pressed={activeFilter === filter} onClick={() => setActiveFilter(filter)}>
            {filter}
            {filter === "Recent" && <span>2024–25</span>}
          </button>
        ))}
      </nav>

      <section className="media-hub-grid" aria-live="polite" aria-label={`${activeFilter} CFI stories`}>
        {visibleItems.map((item, index) => (
          <article key={item.id} className={`media-story-card${index === 0 ? " featured" : ""}`}>
            <div className="media-story-art" aria-hidden="true"><span>{String(item.year).slice(-2)}</span><i /></div>
            <div className="media-story-copy">
              <div className="media-story-meta"><span>{item.category}</span><time dateTime={`${item.year}`}>{item.year}</time></div>
              <h2>{item.title}</h2>
              <p>{item.summary}</p>
              <a href={item.source} target="_blank" rel="noreferrer">Read the CFI source <span aria-hidden="true">↗</span></a>
            </div>
          </article>
        ))}
        {activeFilter === "All stories" && (
          <article className="media-story-card media-story-placeholder">
            <div className="media-story-art" aria-hidden="true"><span>+</span><i /></div>
            <div className="media-story-copy">
              <div className="media-story-meta"><span>UP NEXT</span><time>Coming soon</time></div>
              <h2>More CFI stories are on the way</h2>
              <p>This space is ready for the next project update, event recap or community announcement.</p>
              <span className="media-placeholder-note">STORY SPACE</span>
            </div>
          </article>
        )}
        {visibleItems.length === 0 && <p className="media-hub-empty">No stories in this filter yet. New CFI updates will appear here.</p>}
      </section>
      <footer className="media-hub-footer"><span>CFI · IIT MADRAS</span><span>Stories from ideas in motion.</span></footer>
    </main>
  );
}

export default MediaHub;
