import React, { useState, useEffect, useRef, useContext } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import VisitRow from "./VisitRow";
import "./VisitRow.css";
import "./VisitForm.css";
import { AuthContext } from "./AuthContext";

export default function VisitPage() {
  const { vetId } = useParams();
  const [ItemsPerPage, setItemsPerPage] = useState(5);
  const [Page, setPage] = useState(1);
  const [Visits, setVisits] = useState([]);
  const [Count, setCount] = useState();
  const [Pets, setPets] = useState([]);
  const [selectedVisit, setSelectedVisit] = useState(null);
  const [selectedPet, setSelectedPet] = useState(null);
  const [editVisit, setEditVisit] = useState(null);
  const [editDiagnosis, setEditDiagnosis] = useState(null);
  const [editTreatment, setEditTreatment] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const dropdownRef = useRef(null);
  const [petSearch, setPetSearch] = useState("");
  const [showPetDropdown, setShowPetDropdown] = useState(false);
  const [SortColumn, setSortColum] = useState("name");
  const [SortDirection, setSortDirection] = useState("Asc");
  const [SearchColumn, setSearchColumn] = useState("name");
  const [SearchString, setSearchString] = useState("");
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const filteredPets = Pets.filter((p) =>
    p.name.toLowerCase().includes(petSearch.toLowerCase())
  );

  async function fetchData() {
    const response = await axios.get(
      "https://localhost:7150/visit/get-vet-visits?vetId=" +
        vetId +
        "&page=" +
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
    const alldata = await axios.get(
      "https://localhost:7150/visit/get-vet-visits?vetId=" + vetId
    );

    if (SearchString === "") {
      setCount(alldata.data.visits.length);
    } else {
      setCount(response.data.visits.length);
    }

    if (Pets.length === 0) {
      const pets = await axios.get("https://localhost:7150/owner/0/pet/all");
      setPets(pets.data);
    }
    setVisits(response.data.visits);
  }

  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
    if (Page > Math.ceil(Count / ItemsPerPage)) {
      setPage(Math.ceil(Count / ItemsPerPage));
    }
  }, [Page, Count, ItemsPerPage]);

  useEffect(() => {
    fetchData();
  }, [Page, ItemsPerPage, SortColumn, SortDirection]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowPetDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function deleteVisit(id) {
    try {
      await axios.delete("https://localhost:7150/visit/delete/" + id);
      fetchData();
    } catch (error) {
      alert("Error deleting visit");
    }
  }

  function showDetails(visit, pet) {
    setSelectedVisit(visit);
    setSelectedPet(pet);
    setPetSearch(pet.name);
    setEditVisit({ ...visit });
    setEditDiagnosis({ ...visit.diagnosis });
    setEditTreatment({ ...visit.treatment });
    setShowForm(true);
    setIsCreating(false);
  }

  function cancelEdit() {
    setShowForm(false);
    setSelectedVisit(null);
    setSelectedPet(null);
    setEditVisit(null);
    setEditDiagnosis(null);
    setEditTreatment(null);
    setPetSearch("");
    setIsCreating(false);
  }

  async function updateVisit() {
    if (
      !editVisit.startTime ||
      !editVisit.endTime ||
      !editVisit.reason ||
      !selectedPet ||
      !editDiagnosis.description ||
      !editDiagnosis.severity ||
      !editTreatment.medication ||
      !editTreatment.instructions
    ) {
      alert("Please fill in all fields.");
      return;
    }

    try {
      const payload = {
        startTime: new Date(editVisit.startTime).toISOString(),
        endTime: new Date(editVisit.endTime).toISOString(),
        reason: editVisit.reason,
        petId: selectedPet.id,
        vetId: vetId,
        diagnosis: {
          description: editDiagnosis.description,
          severity: editDiagnosis.severity,
          visitId: selectedVisit.id,
        },
        treatment: {
          visitID: selectedVisit.id,
          medication: editTreatment.medication,
          instructions: editTreatment.instructions,
        },
      };
      await axios.put(
        `https://localhost:7150/visit/update/${selectedVisit.id}`,
        payload
      );

      alert("Visit updated successfully.");
      cancelEdit();
      fetchData();
    } catch (error) {
      console.error(error);
      alert("Error updating visit.");
    }
  }

  async function createVisit() {
    if (
      !editVisit.startTime ||
      !editVisit.endTime ||
      !editVisit.reason ||
      !selectedPet ||
      !editDiagnosis.description ||
      !editDiagnosis.severity ||
      !editTreatment.medication ||
      !editTreatment.instructions
    ) {
      alert("Please fill in all fields.");
      return;
    }

    try {
      const payload = {
        startTime: new Date(editVisit.startTime).toISOString(),
        endTime: new Date(editVisit.endTime).toISOString(),
        reason: editVisit.reason,
        petId: selectedPet.id,
        vetId: vetId,
        diagnosis: {
          description: editDiagnosis.description,
          severity: editDiagnosis.severity,
        },
        treatment: {
          medication: editTreatment.medication,
          instructions: editTreatment.instructions,
        },
      };

      await axios.post(`https://localhost:7150/visit/create`, payload);

      alert("Visit created successfully.");
      cancelEdit();
      fetchData();
    } catch (error) {
      console.error(error);
      alert("Error creating visit.");
    }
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

  return (
    <div id="wrapper">
      <div id="tableContainer" style={{ marginBottom: "20px" }}>
        <div id="tableControls">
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
          <button
            id="createButton"
            onClick={() => {
              setShowForm(true);
              setIsCreating(true);
              setSelectedVisit(null);
              setSelectedPet(null);
              setEditVisit({
                startTime: "",
                endTime: "",
                reason: "",
              });
              setEditDiagnosis({
                description: "",
                severity: "",
              });
              setEditTreatment({
                medication: "",
                instructions: "",
              });
              setPetSearch("");
            }}
            style={{ marginBottom: "0" }}
          >
            Create Visit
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

        <div id="contentWrapper">
          <div style={{ flex: 1 }}>
            <table>
              <thead id="tableHeader">
                <tr>
                  <th
                    onClick={() => handleSort("pet")}
                    style={{ cursor: "pointer" }}
                  >
                    Pet{" "}
                    {SortColumn === "pet"
                      ? SortDirection === "Asc"
                        ? "▲"
                        : "▼"
                      : ""}
                  </th>
                  <th
                    onClick={() => handleSort("visitStart")}
                    style={{ cursor: "pointer" }}
                  >
                    Visit Start{" "}
                    {SortColumn === "visitStart"
                      ? SortDirection === "Asc"
                        ? "▲"
                        : "▼"
                      : ""}
                  </th>
                  <th
                    onClick={() => handleSort("visitEnd")}
                    style={{ cursor: "pointer" }}
                  >
                    Visit End{" "}
                    {SortColumn === "visitEnd"
                      ? SortDirection === "Asc"
                        ? "▲"
                        : "▼"
                      : ""}
                  </th>
                  <th
                    onClick={() => handleSort("reason")}
                    style={{ cursor: "pointer" }}
                  >
                    Reason{" "}
                    {SortColumn === "reason"
                      ? SortDirection === "Asc"
                        ? "▲"
                        : "▼"
                      : ""}
                  </th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {Visits.map((visit) => {
                  const pet = Pets.find((o) => o.id === visit.petId);
                  return (
                    <tr key={visit.id}>
                      <VisitRow
                        pet={pet}
                        visit={visit}
                        deleteVisit={deleteVisit}
                        showDetails={showDetails}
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

          {showForm && (
            <form
              className="visit-details-form"
              onSubmit={(e) => {
                e.preventDefault();
                isCreating ? createVisit() : updateVisit();
              }}
            >
              <h3>{isCreating ? "Create Visit" : "Visit Details"}</h3>

              <div className="dropdown" ref={dropdownRef}>
                <input
                  type="text"
                  placeholder="Search pet"
                  value={petSearch}
                  onChange={(e) => {
                    setPetSearch(e.target.value);
                    setShowPetDropdown(true);
                  }}
                  onFocus={() => setShowPetDropdown(true)}
                  className="owner-search"
                  autoComplete="off"
                  disabled={!isCreating && !!selectedPet}
                />
                {showPetDropdown && filteredPets.length > 0 && (
                  <ul className="dropdown-list">
                    {filteredPets.map((pet) => (
                      <li
                        key={pet.id}
                        className="dropdown-item"
                        onClick={() => {
                          setSelectedPet(pet);
                          setEditVisit((prev) => ({ ...prev, petId: pet.id }));
                          setPetSearch(pet.name);
                          setShowPetDropdown(false);
                        }}
                      >
                        {pet.name} ({pet.species}, {pet.breed})
                      </li>
                    ))}
                  </ul>
                )}
                {showPetDropdown && filteredPets.length === 0 && (
                  <ul className="dropdown-list">
                    <li className="dropdown-item">No pets found</li>
                  </ul>
                )}
              </div>

              <label>
                Visit Start:
                <input
                  type="datetime-local"
                  value={editVisit.startTime}
                  onChange={(e) =>
                    setEditVisit({ ...editVisit, startTime: e.target.value })
                  }
                  required
                />
              </label>

              <label>
                Visit End:
                <input
                  type="datetime-local"
                  value={editVisit.endTime}
                  onChange={(e) =>
                    setEditVisit({ ...editVisit, endTime: e.target.value })
                  }
                  required
                />
              </label>

              <label>
                Reason:
                <input
                  type="text"
                  value={editVisit.reason}
                  onChange={(e) =>
                    setEditVisit({ ...editVisit, reason: e.target.value })
                  }
                  required
                />
              </label>

              <label>
                Diagnosis Description:
                <input
                  type="text"
                  value={editDiagnosis.description}
                  onChange={(e) =>
                    setEditDiagnosis({
                      ...editDiagnosis,
                      description: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Diagnosis Severity:
                <input
                  type="text"
                  value={editDiagnosis.severity}
                  onChange={(e) =>
                    setEditDiagnosis({
                      ...editDiagnosis,
                      severity: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Treatment Medication:
                <input
                  type="text"
                  value={editTreatment.medication}
                  onChange={(e) =>
                    setEditTreatment({
                      ...editTreatment,
                      medication: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Treatment Instructions:
                <textarea
                  value={editTreatment.instructions}
                  onChange={(e) =>
                    setEditTreatment({
                      ...editTreatment,
                      instructions: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <button type="submit">{isCreating ? "Create" : "Update"}</button>
              <button type="button" onClick={cancelEdit}>
                Cancel
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
