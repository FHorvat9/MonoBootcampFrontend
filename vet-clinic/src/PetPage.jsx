import React, { useEffect, useState, useContext } from "react";
import axios from "axios";
import PetRow from "./PetRow";
import PetCreateForm from "./PetCreateForm";

import { AuthContext } from "./AuthContext";
import { useNavigate } from "react-router-dom";
import { getPetOwner } from "./petOwnerService";
import OwnerPetPage from "./OwnerPetPage";
import "./PetForm.css";

export default function PetPage() {
  const [Pets, setPets] = useState([]);
  const [Owners, setOwners] = useState([]);
  const [ItemsPerPage, setItemsPerPage] = useState(5);
  const [Page, setPage] = useState(1);
  const [editing, setEditing] = useState([]);
  const [Count, setCount] = useState();
  const [ShowForm, setShowForm] = useState(false);
  const [SortColumn, setSortColum] = useState("name");
  const [SortDirection, setSortDirection] = useState("Asc");
  const [SearchColumn, setSearchColumn] = useState("name");
  const [SearchString, setSearchString] = useState("");
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  async function fetchData() {
    const response = await axios.get(
      "https://localhost:7150/owner/0/pet/all?Page=" +
        Page +
        "&ItemsPerPage=" +
        ItemsPerPage +
        "&SortDirection=" +
        SortDirection +
        "&SortBy=" +
        SortColumn +
        "&FilterBy=" +
        SearchColumn +
        "&Filter=" +
        SearchString
    );

    const allData = await axios.get("https://localhost:7150/owner/0/pet/all");
    if (Owners.length === 0) {
      const Owners = await axios.get(
        "https://localhost:7150/PetOwner?Page=1&ItemsPerPage=100000000"
      );
      setOwners(Owners.data);
    }
    if (SearchString == "") {
      setCount(allData.data.length);
    } else {
      setCount(response.data.length);
    }

    setPets(response.data);

    const editState = {};
    response.data.forEach((pet) => {
      editState[pet.id] = {
        ...pet,
        birthDate: pet.birthDate ? pet.birthDate.split("T")[0] : "",
      };
    });
    setEditing(editState);
  }

  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
    if (Page > Math.ceil(Count / ItemsPerPage)) {
      setPage(Math.ceil(Count / ItemsPerPage));
      return;
    }
    fetchData();
  }, [Page, ItemsPerPage, SortColumn, SortDirection]);

  function handleFieldChange(id, field, value) {
    setEditing((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
  }
  useEffect(() => {
    const updateHeaderPadding = () => {
      const tbody = document.getElementById("tableBody");
      const thead = document.getElementById("tableHeader");
      if (!tbody || !thead) return;

      const hasVerticalScrollbar = tbody.scrollHeight > tbody.clientHeight;
      thead.style.paddingRight = hasVerticalScrollbar ? "15px" : "0px";
    };

    updateHeaderPadding();
  }, [Pets]);

  async function deletePet(ownerid, id) {
    try {
      await axios.delete(
        "https://localhost:7150/owner/" + ownerid + "/pet/delete/" + id
      );
      fetchData();
    } catch (error) {
      alert("Error");
    }
  }

  async function updatePet(id, pet) {
    if (!pet.birthDate) {
      alert("Birth date is required.");
      return;
    }
    await axios.put(
      "https://localhost:7150/owner/" + pet.ownerId + "/pet/update/" + id,
      pet
    );
    fetchData();
  }

  async function handleCreate(pet) {
    await axios.post(
      "https://localhost:7150/owner/" + pet.ownerId + "/pet/create/",
      pet
    );

    setShowForm(false);
    fetchData();
  }

  function handleCancel() {
    setShowForm(false);
  }

  function handleSort(column) {
    if (SortColumn === column) {
      setSortDirection(SortDirection === "Asc" ? "Desc" : "Asc");
    } else {
      setSortColum(column);
      setSortDirection("Asc");
    }
    setPage(1);
  }

  if (user?.role === "owner") {
    return <OwnerPetPage user={user} />;
  } else {
    return (
      <div id="wrapper">
        <div id="tableContainer">
          <div id="tableControls">
            <select
              value={SearchColumn}
              onChange={(e) => setSearchColumn(e.target.value)}
            >
              <option value="name">Name</option>
              <option value="species">Species</option>
              <option value="breed">Breed</option>
            </select>

            <input
              type="text"
              value={SearchString}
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
              value={ItemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
            >
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="25">25</option>
              <option value="50">50</option>
            </select>
            <label> Items in table: {Count} </label>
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
                  {SortColumn === "name"
                    ? SortDirection === "Asc"
                      ? "▲"
                      : "▼"
                    : ""}
                </th>
                <th
                  onClick={() => handleSort("species")}
                  style={{ cursor: "pointer" }}
                >
                  Species{" "}
                  {SortColumn === "species"
                    ? SortDirection === "Asc"
                      ? "▲"
                      : "▼"
                    : ""}
                </th>
                <th
                  onClick={() => handleSort("breed")}
                  style={{ cursor: "pointer" }}
                >
                  Breed{" "}
                  {SortColumn === "breed"
                    ? SortDirection === "Asc"
                      ? "▲"
                      : "▼"
                    : ""}
                </th>
                <th
                  onClick={() => handleSort("birthDate")}
                  style={{ cursor: "pointer" }}
                >
                  Birth Date{" "}
                  {SortColumn === "birthDate"
                    ? SortDirection === "Asc"
                      ? "▲"
                      : "▼"
                    : ""}
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {Pets.map((pet) => {
                const owner = Owners.find((o) => o.id === pet.ownerId);

                return (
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
                );
              })}
            </tbody>
          </table>
          <div id="paginationWrapper">
            <button onClick={() => setPage(Math.max(Page - 1, 1))}>
              PrevPage
            </button>
            <p>
              {Page} / {Math.ceil(Count / ItemsPerPage)}
            </p>
            <button
              onClick={() => {
                const maxPage = Math.ceil(Count / ItemsPerPage);
                if (Page < maxPage) {
                  setPage(Page + 1);
                }
              }}
            >
              NextPage
            </button>
          </div>
        </div>
        {ShowForm && (
          <PetCreateForm
            onCreate={handleCreate}
            onCancel={handleCancel}
            owners={Owners}
          />
        )}
      </div>
    );
  }
}
