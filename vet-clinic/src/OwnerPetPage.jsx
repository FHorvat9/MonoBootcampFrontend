import React, { useEffect, useState } from "react";
import axios from "axios";
import PetRow from "./PetRow";
import PetCreateForm from "./PetCreateForm";

import { getPetOwner } from "./petOwnerService";

export default function OwnerPetPage({ user }) {
  const [pets, setPets] = useState([]);
  const [owner, setOwner] = useState("");
  const [editing, setEditing] = useState({});
  const [searchColumn, setSearchColumn] = useState("name");
  const [searchString, setSearchString] = useState("");
  const [sortColumn, setSortColumn] = useState("name");
  const [sortDirection, setSortDirection] = useState("Asc");
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchData();
  }, [page, itemsPerPage, sortColumn, sortDirection]);

  useEffect(() => {
    async function fetchOwner() {
      const response = await getPetOwner(user.id);
      setOwner(response.data);
    }
    fetchOwner();
  }, [user.id]);

  async function fetchData() {
    try {
      const response = await axios.get(
        `https://localhost:7150/owner/${user.id}/pet`
      );

      let filtered = response.data;

      if (searchString.trim() !== "") {
        filtered = filtered.filter((pet) =>
          pet[searchColumn]?.toLowerCase().includes(searchString.toLowerCase())
        );
      }

      filtered.sort((a, b) => {
        const valA = a[sortColumn]?.toLowerCase?.() || a[sortColumn];
        const valB = b[sortColumn]?.toLowerCase?.() || b[sortColumn];
        if (valA < valB) return sortDirection === "Asc" ? -1 : 1;
        if (valA > valB) return sortDirection === "Asc" ? 1 : -1;
        return 0;
      });

      setCount(filtered.length);

      const startIndex = (page - 1) * itemsPerPage;
      const paginated = filtered.slice(startIndex, startIndex + itemsPerPage);
      setPets(paginated);

      const editState = {};
      paginated.forEach((pet) => {
        editState[pet.id] = {
          ...pet,
          birthDate: pet.birthDate?.split("T")[0] || "",
        };
      });
      setEditing(editState);
    } catch (error) {
      console.error("Failed to fetch pets:", error);
    }
  }

  function handleSort(column) {
    if (column === sortColumn) {
      setSortDirection((prev) => (prev === "Asc" ? "Desc" : "Asc"));
    } else {
      setSortColumn(column);
      setSortDirection("Asc");
    }
  }

  function handleFieldChange(id, field, value) {
    setEditing((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
  }

  async function updatePet(id, pet) {
    if (!pet.birthDate) {
      alert("Birth date is required.");
      return;
    }
    await axios.put(
      `https://localhost:7150/owner/${user.id}/pet/update/${id}`,
      pet
    );
    fetchData();
  }

  async function deletePet(ownerId, id) {
    try {
      await axios.delete(
        `https://localhost:7150/owner/${ownerId}/pet/delete/${id}`
      );
      fetchData();
    } catch (error) {
      alert("Delete failed.");
    }
  }

  async function handleCreate(newPet) {
    await axios.post(`https://localhost:7150/owner/${user.id}/pet/create`, {
      ...newPet,
      ownerId: user.id,
    });
    setShowForm(false);
    fetchData();
  }

  function handleCancel() {
    setShowForm(false);
  }

  return (
    <div id="wrapper">
      <div id="tableContainer">
        <div id="tableControls">
          <select
            value={searchColumn}
            onChange={(e) => setSearchColumn(e.target.value)}
          >
            <option value="name">Name</option>
            <option value="species">Species</option>
            <option value="breed">Breed</option>
          </select>

          <input
            type="text"
            value={searchString}
            onChange={(e) => setSearchString(e.target.value)}
            placeholder="Search..."
            style={{ marginLeft: "5px" }}
          />

          <button
            onClick={() => {
              setPage(1);
              fetchData();
            }}
            style={{ marginLeft: "5px" }}
          >
            Search
          </button>
          <button onClick={() => setShowForm(true)} id="createButton">
            Create
          </button>
          <label> Items per page: </label>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setPage(1);
            }}
          >
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
          </select>
          <label> Items in table: {count} </label>
        </div>

        <table>
          <thead id="tableHeader">
            <tr>
              <th>Owner</th>
              <th
                onClick={() => handleSort("name")}
                style={{ cursor: "pointer" }}
              >
                Name{" "}
                {sortColumn === "name" && (sortDirection === "Asc" ? "▲" : "▼")}
              </th>
              <th
                onClick={() => handleSort("species")}
                style={{ cursor: "pointer" }}
              >
                Species{" "}
                {sortColumn === "species" &&
                  (sortDirection === "Asc" ? "▲" : "▼")}
              </th>
              <th
                onClick={() => handleSort("breed")}
                style={{ cursor: "pointer" }}
              >
                Breed{" "}
                {sortColumn === "breed" &&
                  (sortDirection === "Asc" ? "▲" : "▼")}
              </th>
              <th
                onClick={() => handleSort("birthDate")}
                style={{ cursor: "pointer" }}
              >
                Birth Date{" "}
                {sortColumn === "birthDate" &&
                  (sortDirection === "Asc" ? "▲" : "▼")}
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {pets.map((pet) => (
              <tr key={pet.id}>
                <PetRow
                  pet={pet}
                  owner={owner}
                  deletePet={deletePet}
                  updatePet={updatePet}
                  editing={editing}
                  handleFieldChange={handleFieldChange}
                />
              </tr>
            ))}
          </tbody>
        </table>

        <div id="paginationWrapper">
          <button onClick={() => setPage(Math.max(page - 1, 1))}>
            PrevPage
          </button>
          <p>
            {page} / {Math.ceil(count / itemsPerPage)}
          </p>
          <button
            onClick={() => {
              const maxPage = Math.ceil(count / itemsPerPage);
              if (page < maxPage) setPage(page + 1);
            }}
          >
            NextPage
          </button>
        </div>
      </div>

      {showForm && (
        <PetCreateForm
          onCreate={handleCreate}
          onCancel={handleCancel}
          owners={owner}
        />
      )}
    </div>
  );
}
