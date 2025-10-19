export default function PetRow({
  pet,
  owner,
  deletePet,
  updatePet,
  editing,
  handleFieldChange,
}) {
  function formatDate(dateString) {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (isNaN(date)) return "";
    return date.toISOString().split("T")[0];
  }

  return (
    <>
      <td>{owner.fullName}</td>
      <td>
        <input
          className="invis"
          value={editing[pet.id]?.name || ""}
          onChange={(e) => handleFieldChange(pet.id, "name", e.target.value)}
        />
      </td>
      <td>
        <input
          className="invis"
          value={editing[pet.id]?.species || ""}
          onChange={(e) => handleFieldChange(pet.id, "species", e.target.value)}
        />
      </td>
      <td>
        <input
          className="invis"
          value={editing[pet.id]?.breed || ""}
          onChange={(e) => handleFieldChange(pet.id, "breed", e.target.value)}
        />
      </td>
      <td>
        <input
          className="invis"
          type="date"
          required
          max={new Date().toISOString().split("T")[0]}
          value={formatDate(editing[pet.id]?.birthDate) || ""}
          onChange={(e) =>
            handleFieldChange(pet.id, "birthDate", e.target.value)
          }
        />
      </td>
      <td>
        <button onClick={() => deletePet(owner.id, pet.id)}>Delete</button>
        <button onClick={() => updatePet(pet.id, editing[pet.id])}>
          Update
        </button>
      </td>
    </>
  );
}
