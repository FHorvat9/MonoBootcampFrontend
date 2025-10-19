export default function VisitRow({ pet, visit, deleteVisit, showDetails }) {
  function formatDate(dateString) {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (isNaN(date)) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${year}-${month}-${day} ${hours}:${minutes}`;
  }

  return (
    <>
      <td>{pet.name}</td>
      <td>{formatDate(visit.startTime)}</td>
      <td>{formatDate(visit.endTime)}</td>
      <td>{visit.reason}</td>

      <td>
        <button onClick={() => deleteVisit(visit.id)}>Delete</button>
        <button onClick={() => showDetails(visit, pet)}>Show details</button>
      </td>
    </>
  );
}
