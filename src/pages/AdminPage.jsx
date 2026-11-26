import { useEffect, useMemo, useState } from "react";
import destinations from "../data/destinations";
import "./AdminPage.css";

const fallbackClubs = destinations.filter((item) => item.path.startsWith("/clubs/"));
const apiUrl = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
const listFields = [
  ["focus", "Focus areas"],
  ["activities", "Flagship activities"],
  ["achievements", "Achievements"],
  ["competitions", "Competitions"],
  ["projects", "Notable projects"],
];
const imageFields = [
  ["logoImage", "Club logo"],
  ["groupPhoto", "Group photo"],
  ["achievementImage", "Achievement image"],
  ["projectImage", "Project image"],
];

function initialForm(club) {
  return {
    title: club.title || "",
    floor: club.floor || "Terrace",
    category: club.category || "",
    description: club.description || "",
    intro: club.intro || "",
    founded: club.founded || "",
    contactEmail: club.contactEmail || "",
    websiteLabel: club.website?.label || "",
    websiteUrl: club.website?.url || "",
    accent: club.accent || "#e65332",
    symbol: club.symbol || "",
    ...Object.fromEntries(listFields.map(([field]) => [field, Array.isArray(club[field]) ? [...club[field]] : []])),
    related: Array.isArray(club.related) ? [...club.related] : [],
    ...Object.fromEntries(imageFields.map(([field]) => [field, club[field] || ""])),
    customSections: Array.isArray(club.customSections) ? club.customSections.map((section) => ({ ...section })) : [],
  };
}

function ListEditor({ label, value = [], onChange, hint, suggestions }) {
  const list = Array.isArray(value) ? value : [];
  return (
    <fieldset className="admin-list-editor">
      <legend>{label}</legend>
      {hint && <p className="admin-field-hint">{hint}</p>}
      <div className="admin-list-rows">
        {list.map((item, index) => (
          <div className="admin-list-row" key={`${index}-${item}`}>
            {suggestions ? (
              <select value={item} onChange={(event) => onChange(list.map((entry, current) => current === index ? event.target.value : entry))}>
                <option value="">Choose a destination</option>
                {suggestions.map((option) => <option key={option.path} value={option.path}>{option.title}</option>)}
              </select>
            ) : (
              <input value={item} onChange={(event) => onChange(list.map((entry, current) => current === index ? event.target.value : entry))} aria-label={`${label}, item ${index + 1}`} />
            )}
            <button type="button" className="admin-icon-button" onClick={() => onChange(list.filter((_, current) => current !== index))} aria-label={`Remove item ${index + 1}`} title="Remove item">×</button>
          </div>
        ))}
        {list.length === 0 && <p className="admin-empty-list">No entries yet.</p>}
      </div>
      <button type="button" className="admin-add-button" onClick={() => onChange([...list, ""])}>＋ Add item</button>
    </fieldset>
  );
}

function ImageField({ label, value, onChange, onUpload, uploading }) {
  return (
    <div className="admin-image-field">
      <div className="admin-image-preview">
        {value ? <img src={value} alt={`${label} preview`} /> : <span>IMAGE<br />SPACE</span>}
      </div>
      <div className="admin-image-controls">
        <strong>{label}</strong>
        <label className="admin-upload-button">
          {uploading ? "Uploading…" : "Upload image"}
          <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" disabled={uploading} onChange={(event) => event.target.files?.[0] && onUpload(event.target.files[0])} />
        </label>
        <label className="admin-url-field">Or use an HTTPS image link<input type="url" value={value.startsWith("https://") ? value : ""} onChange={(event) => onChange(event.target.value)} placeholder="https://…" /></label>
        {value && <button type="button" className="admin-remove-link" onClick={() => onChange("")}>Remove image</button>}
      </div>
    </div>
  );
}

function AdminPage() {
  const isStaticHost = !import.meta.env.DEV && (window.location.hostname.endsWith("github.io") || import.meta.env.BASE_URL !== "/");
  const [clubs, setClubs] = useState(fallbackClubs);
  const [selectedPath, setSelectedPath] = useState(fallbackClubs[0]?.path || "");
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [csrfToken, setCsrfToken] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [adminView, setAdminView] = useState("content");
  const [form, setForm] = useState(null);
  const [users, setUsers] = useState([]);
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [replacementPassword, setReplacementPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState("");
  const selectedClub = useMemo(() => clubs.find((club) => club.path === selectedPath) || clubs[0], [clubs, selectedPath]);
  const otherDestinations = useMemo(() => [
    ...clubs.map(({ path, title }) => ({ path, title })),
    { path: "/donor-wall", title: "Donor Wall" },
    { path: "/wall-of-fame", title: "Wall of Fame" },
    { path: "/media", title: "Media" },
  ], [clubs]);

  useEffect(() => {
    if (isStaticHost) {
      setCheckingSession(false);
      return;
    }
    Promise.all([
      fetch(apiUrl("/api/admin/session")).then((response) => response.json()),
      fetch(apiUrl("/api/clubs")).then((response) => response.ok ? response.json() : Promise.reject(new Error("Club data unavailable"))),
    ]).then(async ([session, items]) => {
      setAuthenticated(Boolean(session.authenticated));
      setCsrfToken(session.csrfToken || "");
      if (Array.isArray(items)) setClubs(items);
      if (session.authenticated) {
        const response = await fetch("/api/admin/users");
        if (response.ok) setUsers(await response.json());
      }
    }).catch(() => setError("The admin service is not available. Start the website with its backend enabled."))
      .finally(() => setCheckingSession(false));
  }, [isStaticHost]);

  useEffect(() => {
    if (!selectedClub) return;
    setForm(initialForm(selectedClub));
    setNotice("");
  }, [selectedClub]);

  const updateField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  async function signIn(event) {
    event.preventDefault();
    setError("");
    try {
      const response = await fetch(apiUrl("/api/admin/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not sign in.");
      setAuthenticated(true);
      setCsrfToken(result.csrfToken || "");
      setPassword("");
      const usersResponse = await fetch(apiUrl("/api/admin/users"));
      if (usersResponse.ok) setUsers(await usersResponse.json());
    } catch (cause) {
      setError(cause.message || "Could not sign in.");
    }
  }

  async function signOut() {
    await fetch(apiUrl("/api/admin/logout"), { method: "POST", headers: { "X-CFI-CSRF": csrfToken } });
    setAuthenticated(false);
    setCsrfToken("");
  }

  async function uploadImage(field, file) {
    setUploadingField(field);
    setError("");
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error("Images must be 5 MB or smaller.");
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(",")[1]);
        reader.onerror = () => reject(new Error("Could not read this image."));
        reader.readAsDataURL(file);
      });
      const response = await fetch(apiUrl("/api/admin/uploads"), {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CFI-CSRF": csrfToken },
        body: JSON.stringify({ mimeType: file.type, data: dataUrl }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not upload image.");
      updateField(field, result.url);
    } catch (cause) {
      setError(cause.message || "Could not upload image.");
    } finally {
      setUploadingField("");
    }
  }

  async function saveClub(event) {
    event.preventDefault();
    if (!selectedClub || !form) return;
    setSaving(true);
    setError("");
    setNotice("");
    const payload = {
      ...form,
      website: form.websiteUrl.trim() ? { label: form.websiteLabel || "Visit website", url: form.websiteUrl } : null,
    };
    delete payload.websiteLabel;
    delete payload.websiteUrl;
    try {
      const slug = encodeURIComponent(selectedClub.path.replace(/^\/clubs\//, ""));
      const response = await fetch(apiUrl(`/api/admin/clubs/${slug}`), {
        method: "PUT",
        headers: { "Content-Type": "application/json", "X-CFI-CSRF": csrfToken },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save club details.");
      const updatedClubs = clubs.map((club) => club.path === result.path ? result : club);
      setClubs(updatedClubs);
      window.dispatchEvent(new CustomEvent("cfi-clubs-updated", { detail: updatedClubs }));
      try { window.localStorage.setItem("cfi-clubs-updated-at", String(Date.now())); } catch { /* Same-tab updates still work without storage access. */ }
      setNotice(`${result.title} details saved.`);
    } catch (cause) {
      setError(cause.message || "Could not save club details.");
    } finally {
      setSaving(false);
    }
  }

  async function createAdmin(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      const response = await fetch(apiUrl("/api/admin/users"), {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CFI-CSRF": csrfToken },
        body: JSON.stringify({ username: newUsername, password: newPassword }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not create account.");
      setUsers((current) => [...current, result]);
      setNewUsername("");
      setNewPassword("");
      setNotice(`Admin account “${result.username}” added.`);
    } catch (cause) {
      setError(cause.message || "Could not create account.");
    }
  }

  async function removeAdmin(user) {
    if (!window.confirm(`Remove admin account “${user.username}”?`)) return;
    setError("");
    try {
      const response = await fetch(apiUrl(`/api/admin/users/${user.id}`), { method: "DELETE", headers: { "X-CFI-CSRF": csrfToken } });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not remove account.");
      setUsers((current) => current.filter((item) => item.id !== user.id));
      setNotice(`Admin account “${user.username}” removed.`);
    } catch (cause) {
      setError(cause.message || "Could not remove account.");
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      const response = await fetch(apiUrl("/api/admin/password"), {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-CFI-CSRF": csrfToken },
        body: JSON.stringify({ currentPassword, newPassword: replacementPassword }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not change password.");
      setCsrfToken(result.csrfToken);
      setCurrentPassword("");
      setReplacementPassword("");
      setNotice("Your password has been updated.");
    } catch (cause) {
      setError(cause.message || "Could not change password.");
    }
  }

  if (isStaticHost) {
    return (
      <main className="admin-page">
        <header className="admin-page-heading"><span>CFI · CONTENT MANAGEMENT</span><h1>Local content editor</h1><p>The public site is hosted as static files.</p></header>
        <section className="admin-static-notice"><h2>Update content from the project workspace</h2><p>GitHub Pages cannot run the secure admin backend. To edit club information or upload images, start the site locally with <code>npm run dev</code>, sign in at <code>/admin</code>, then commit and push the saved changes. GitHub will publish the updated content automatically.</p></section>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <header className="admin-page-heading">
        <span>CFI · CONTENT MANAGEMENT</span>
        <h1>Club admin</h1>
        <p>Manage club profiles, media and public page content.</p>
      </header>
      {checkingSession ? <p className="admin-status">Connecting to the admin service…</p> : !authenticated ? (
        <form className="admin-login" onSubmit={signIn}>
          <h2>Admin sign in</h2>
          <label>Username<input autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required /></label>
          <label>Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
          {error && <p className="admin-error" role="alert">{error}</p>}
          <button className="admin-primary" type="submit">Sign in</button>
        </form>
      ) : (
        <section className="admin-editor">
          <div className="admin-editor-topline">
            <div className="admin-view-tabs" role="tablist" aria-label="Admin sections">
              <button type="button" role="tab" aria-selected={adminView === "content"} className={adminView === "content" ? "active" : ""} onClick={() => setAdminView("content")}>Club content</button>
              <button type="button" role="tab" aria-selected={adminView === "accounts"} className={adminView === "accounts" ? "active" : ""} onClick={() => setAdminView("accounts")}>Admin accounts</button>
            </div>
            <button className="admin-quiet" type="button" onClick={signOut}>Sign out</button>
          </div>

          {adminView === "accounts" ? (
            <div className="admin-account-panel">
              <div><h2>Admin accounts</h2><p>Each account has its own password and private signed-in session.</p></div>
              <div className="admin-user-list">
                {users.map((user) => <div className="admin-user-row" key={user.id}><span><strong>{user.username}</strong><small>Administrator · added {new Date(user.createdAt).toLocaleDateString()}</small></span><button className="admin-remove-link" type="button" onClick={() => removeAdmin(user)}>Remove</button></div>)}
              </div>
              <form className="admin-new-user" onSubmit={createAdmin}>
                <h3>Add an admin</h3>
                <label>Username<input value={newUsername} onChange={(event) => setNewUsername(event.target.value)} minLength={3} maxLength={32} required /></label>
                <label>Password<input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} minLength={14} maxLength={256} autoComplete="new-password" required /><small>Use at least 14 characters. The password is stored as a salted hash.</small></label>
                <button className="admin-primary" type="submit">Add admin account</button>
              </form>
              <form className="admin-new-user" onSubmit={changePassword}>
                <h3>Change your password</h3>
                <label>Current password<input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} autoComplete="current-password" required /></label>
                <label>New password<input type="password" value={replacementPassword} onChange={(event) => setReplacementPassword(event.target.value)} minLength={14} maxLength={256} autoComplete="new-password" required /><small>Use at least 14 characters.</small></label>
                <button className="admin-primary" type="submit">Update password</button>
              </form>
            </div>
          ) : <>
            <div className="admin-content-selector">
              <label>Choose a club<select value={selectedPath} onChange={(event) => setSelectedPath(event.target.value)}>{clubs.map((club) => <option key={club.path} value={club.path}>{club.title}</option>)}</select></label>
              {selectedClub?.updatedAt && <small>Last saved {new Date(selectedClub.updatedAt).toLocaleString()} by {selectedClub.updatedBy || "admin"}</small>}
            </div>
            {form && <form className="admin-fields" onSubmit={saveClub}>
              <section className="admin-section">
                <div className="admin-section-heading"><span>01</span><div><h2>Identity and placement</h2><p>Set the club name, location and visual identity.</p></div></div>
                <div className="admin-fields-row">
                  <label>Club name<input value={form.title} onChange={(event) => updateField("title", event.target.value)} required /></label>
                  <label>Floor<select value={form.floor} onChange={(event) => updateField("floor", event.target.value)}><option>First floor</option><option>Terrace</option></select></label>
                </div>
                <label>Category<input value={form.category} onChange={(event) => updateField("category", event.target.value)} /></label>
                <div className="admin-fields-row">
                  <label>Accent color<span className="admin-color-control"><input type="color" value={form.accent} onChange={(event) => updateField("accent", event.target.value)} /><input value={form.accent} onChange={(event) => updateField("accent", event.target.value)} aria-label="Accent color hex value" /></span></label>
                  <label>Fallback symbol<input value={form.symbol} onChange={(event) => updateField("symbol", event.target.value)} maxLength={8} /></label>
                </div>
              </section>

              <section className="admin-section">
                <div className="admin-section-heading"><span>02</span><div><h2>Page copy</h2><p>Write the text people see when they visit the club space.</p></div></div>
                <label>Short description<textarea rows="3" value={form.description} onChange={(event) => updateField("description", event.target.value)} /></label>
                <label>About the club<textarea rows="5" value={form.intro} onChange={(event) => updateField("intro", event.target.value)} /></label>
                <label>Founded<input value={form.founded} onChange={(event) => updateField("founded", event.target.value)} placeholder="Year or short date" /></label>
              </section>

              <section className="admin-section">
                <div className="admin-section-heading"><span>03</span><div><h2>Images</h2><p>Upload club media or add a secure image link. PNG, JPG, WEBP and GIF up to 5 MB.</p></div></div>
                <div className="admin-image-grid">{imageFields.map(([field, label]) => <ImageField key={field} label={label} value={form[field]} onChange={(value) => updateField(field, value)} onUpload={(file) => uploadImage(field, file)} uploading={uploadingField === field} />)}</div>
              </section>

              <section className="admin-section">
                <div className="admin-section-heading"><span>04</span><div><h2>Contact</h2><p>Control the contact address and the website button.</p></div></div>
                <label>Contact email<input type="email" value={form.contactEmail} onChange={(event) => updateField("contactEmail", event.target.value)} /></label>
                <div className="admin-fields-row">
                  <label>Website button label<input value={form.websiteLabel} onChange={(event) => updateField("websiteLabel", event.target.value)} /></label>
                  <label>Website URL<input type="url" value={form.websiteUrl} onChange={(event) => updateField("websiteUrl", event.target.value)} placeholder="https://…" /></label>
                </div>
              </section>

              <section className="admin-section">
                <div className="admin-section-heading"><span>05</span><div><h2>Club details</h2><p>Add, remove or edit individual items. Changes appear in the matching glossary sections.</p></div></div>
                <div className="admin-repeaters">
                  {listFields.map(([field, label]) => <ListEditor key={field} label={label} value={form[field]} onChange={(value) => updateField(field, value)} />)}
                  <ListEditor label="Related destinations" hint="Choose which other CFI spaces appear as links." suggestions={otherDestinations.filter((item) => item.path !== selectedClub?.path)} value={form.related} onChange={(value) => updateField("related", value)} />
                </div>
              </section>

              <section className="admin-section">
                <div className="admin-section-heading"><span>06</span><div><h2>Custom page sections</h2><p>Add extra sections when the standard club tabs need more detail.</p></div></div>
                <div className="admin-custom-sections">
                  {form.customSections.map((section, index) => <article className="admin-custom-section" key={index}>
                    <div className="admin-custom-section-heading"><strong>Section {index + 1}</strong><button className="admin-remove-link" type="button" onClick={() => updateField("customSections", form.customSections.filter((_, current) => current !== index))}>Remove</button></div>
                    <label>Section title<input value={section.title} onChange={(event) => updateField("customSections", form.customSections.map((item, current) => current === index ? { ...item, title: event.target.value } : item))} /></label>
                    <label>Section content<textarea rows="4" value={section.body} onChange={(event) => updateField("customSections", form.customSections.map((item, current) => current === index ? { ...item, body: event.target.value } : item))} /></label>
                    <label>Image URL, optional<input type="url" value={section.image || ""} onChange={(event) => updateField("customSections", form.customSections.map((item, current) => current === index ? { ...item, image: event.target.value } : item))} placeholder="https://…" /></label>
                  </article>)}
                  {form.customSections.length === 0 && <p className="admin-empty-list">No custom sections yet.</p>}
                  <button className="admin-add-button" type="button" onClick={() => updateField("customSections", [...form.customSections, { title: "", body: "", image: "" }])}>＋ Add a custom section</button>
                </div>
              </section>

              {error && <p className="admin-error" role="alert">{error}</p>}
              {notice && <p className="admin-success" role="status">{notice}</p>}
              <div className="admin-save-bar"><span>Changes are saved to the club profile and reflected on its public page.</span><button className="admin-primary" type="submit" disabled={saving || Boolean(uploadingField)}>{saving ? "Saving…" : "Save changes"}</button></div>
            </form>}
          </>}
          {adminView === "accounts" && <>{error && <p className="admin-error" role="alert">{error}</p>}{notice && <p className="admin-success" role="status">{notice}</p>}</>}
        </section>
      )}
    </main>
  );
}

export default AdminPage;
