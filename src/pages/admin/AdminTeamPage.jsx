import { useCallback, useEffect, useState } from "react";
import { mediaUrl } from "../../utils/media";

const API = import.meta.env.VITE_API_URL;

const emptyForm = {
  name: "",
  role: "",
  responsibility: "",
  imageURL: "",
  facebookURL: "",
  telegramURL: "",
  githubURL: "",
  sortOrder: "0",
  isActive: true,
};

export default function AdminTeamPage() {
  const [members, setMembers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const api = useCallback(async (options = {}) => {
    const response = await fetch(`${API}/AdminTeam.php`, {
      credentials: "include",
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
    const data = await response.json();
    if (!response.ok || data.success === false) {
      throw new Error(data.error || "Team request failed.");
    }
    return data;
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api();
      setMembers(data.team || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    load();
  }, [load]);

  function change(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function edit(member) {
    setEditingId(member.TeamMemberID);
    setForm({
      name: member.Name || "",
      role: member.Role || "",
      responsibility: member.Responsibility || "",
      imageURL: member.ImageURL || "",
      facebookURL: member.FacebookURL || "",
      telegramURL: member.TelegramURL || "",
      githubURL: member.GitHubURL || "",
      sortOrder: String(member.SortOrder ?? 0),
      isActive: member.IsActive === true || member.IsActive === 1,
    });
    setMessage("");
  }

  function reset() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function uploadImage(file) {
    if (!file) return;
    setError("");
    setMessage("Uploading member photo...");
    const body = new FormData();
    body.append("image", file);

    try {
      const response = await fetch(`${API}/UploadTeamImage.php`, {
        method: "POST",
        credentials: "include",
        body,
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to upload member photo.");
      }
      setForm((current) => ({ ...current, imageURL: data.url }));
      setMessage("Photo uploaded. Save the member to keep the change.");
    } catch (err) {
      setMessage("");
      setError(err.message);
    }
  }

  async function save(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!form.name.trim() || !form.role.trim()) {
      setError("Name and role are required.");
      return;
    }

    const sortOrder = Number(form.sortOrder);
    if (!Number.isInteger(sortOrder) || sortOrder < 0) {
      setError("Display order must be a positive whole number.");
      return;
    }

    setSaving(true);
    try {
      const data = await api({
        method: "POST",
        body: JSON.stringify({
          action: editingId ? "update" : "create",
          teamMemberId: editingId,
          name: form.name.trim(),
          role: form.role.trim(),
          responsibility: form.responsibility.trim(),
          imageURL: form.imageURL.trim(),
          facebookURL: form.facebookURL.trim(),
          telegramURL: form.telegramURL.trim(),
          githubURL: form.githubURL.trim(),
          sortOrder,
          isActive: form.isActive,
        }),
      });
      setMessage(data.message || "Team member saved.");
      reset();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggle(member) {
    setError("");
    setMessage("");
    try {
      const data = await api({
        method: "POST",
        body: JSON.stringify({
          action: "toggle",
          teamMemberId: member.TeamMemberID,
          isActive: !(member.IsActive === true || member.IsActive === 1),
        }),
      });
      setMessage(data.message || "Member status updated.");
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteMember(member) {
    if (!window.confirm(`Delete "${member.Name}" from the team?`)) return;

    setError("");
    setMessage("");
    try {
      const data = await api({
        method: "POST",
        body: JSON.stringify({
          action: "delete",
          teamMemberId: member.TeamMemberID,
        }),
      });
      setMessage(data.message || "Team member permanently deleted.");
      if (editingId === member.TeamMemberID) reset();
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="admin-page">
      <p className="eyebrow">PUBLIC WEBSITE</p>
      <h1>Team members</h1>
      <p>Manage the team shown on the About page and upload member photos.</p>
      {error && <p className="error-message" role="alert">{error}</p>}
      {message && <p className="admin-success" role="status">{message}</p>}

      <form className="admin-form" onSubmit={save}>
        <h2>{editingId ? "Edit team member" : "Add team member"}</h2>
        <div className="admin-form-grid">
          <label>
            Name *
            <input
              required
              maxLength={120}
              value={form.name}
              onChange={(event) => change("name", event.target.value)}
              placeholder="OM VEASNA"
            />
          </label>
          <label>
            Role *
            <input
              required
              maxLength={80}
              value={form.role}
              onChange={(event) => change("role", event.target.value)}
              placeholder="Leader"
            />
          </label>
          <label className="admin-form-full">
            Responsibility
            <input
              maxLength={300}
              value={form.responsibility}
              onChange={(event) => change("responsibility", event.target.value)}
              placeholder="Handled the full project"
            />
          </label>
          <label>
            Display order
            <input
              type="number"
              min="0"
              value={form.sortOrder}
              onChange={(event) => change("sortOrder", event.target.value)}
            />
          </label>
          <label>
            Facebook URL
            <input
              type="url"
              value={form.facebookURL}
              onChange={(event) => change("facebookURL", event.target.value)}
              placeholder="https://facebook.com/username"
            />
          </label>
          <label>
            Telegram URL
            <input
              type="url"
              value={form.telegramURL}
              onChange={(event) => change("telegramURL", event.target.value)}
              placeholder="https://t.me/username"
            />
          </label>
          <label>
            GitHub URL
            <input
              type="url"
              value={form.githubURL}
              onChange={(event) => change("githubURL", event.target.value)}
              placeholder="https://github.com/username"
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) => change("isActive", event.target.checked)}
            />
            {" "}Active on About page
          </label>
          <label className="admin-form-full">
            Member photo
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(event) => uploadImage(event.target.files?.[0])}
            />
          </label>
        </div>

        {form.imageURL && (
          <div className="admin-team-preview">
            <img
              src={mediaUrl(form.imageURL)}
              alt="Member preview"
              onError={(event) => {
                event.currentTarget.hidden = true;
              }}
            />
            <span>{form.imageURL}</span>
          </div>
        )}

        <div className="admin-form-actions">
          {editingId && (
            <button type="button" className="btn btn-secondary" onClick={reset}>
              Cancel
            </button>
          )}
          <button className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Update member" : "Add member"}
          </button>
        </div>
      </form>

      <section className="admin-table-section">
        <h2>Existing team members</h2>
        {loading ? (
          <p>Loading team members...</p>
        ) : (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Photo</th>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Responsibility</th>
                  <th>Order</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr key={member.TeamMemberID}>
                    <td>
                      {member.ImageURL ? (
                        <img
                          className="admin-team-thumb"
                          src={mediaUrl(member.ImageURL)}
                          alt=""
                          onError={(event) => {
                            event.currentTarget.hidden = true;
                          }}
                        />
                      ) : (
                        "-"
                      )}
                    </td>
                    <td>{member.Name}</td>
                    <td>{member.Role}</td>
                    <td>{member.Responsibility}</td>
                    <td>{member.SortOrder}</td>
                    <td>{member.IsActive === true || member.IsActive === 1 ? "Active" : "Inactive"}</td>
                    <td>
                      <button type="button" className="admin-table-button" onClick={() => edit(member)}>Edit</button>
                      <button type="button" className="admin-table-button" onClick={() => toggle(member)}>
                        {member.IsActive === true || member.IsActive === 1 ? "Hide" : "Show"}
                      </button>
                      <button type="button" className="admin-table-button admin-table-button-danger" onClick={() => deleteMember(member)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {!members.length && (
                  <tr><td colSpan={7}>No team members found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
