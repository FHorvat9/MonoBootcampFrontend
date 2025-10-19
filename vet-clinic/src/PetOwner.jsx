import React, { useEffect, useState, useContext } from "react";
import "./dropdown.css";
import { useNavigate } from "react-router-dom";
import {
  getPetOwners,
  getPets,
  createPetOwner,
  deletePetOwner,
  editPetOwner,
  getCount,
} from "./petOwnerService";
import { AuthContext } from "./AuthContext";

function PetOwner() {
  const [petOwners, setPetOwners] = useState([]);
  const [petsByOwner, setPetsByOwner] = useState({});
  const [visiblePets, setVisiblePets] = useState({});

  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [editingOwnerId, setEditingOwnerId] = useState(null);

  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [sortColumn, setSortColumn] = useState("fullName");
  const [sortDirection, setSortDirection] = useState("Asc");
  const [searchColumn, setSearchColumn] = useState("fullName");
  const [searchString, setSearchString] = useState("");
  const [totalCount, setTotalCount] = useState(0);

  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const date = new Date();

  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, [navigate]);

  useEffect(() => {
    fetchPetOwners();
  }, [page, itemsPerPage, sortColumn, sortDirection]);

  async function fetchPetOwners() {
    try {
      const response = await getPetOwners({
        page,
        itemsPerPage,
        sortBy: sortColumn,
        sortDirection,
        filterBy: searchColumn,
        filter: searchString,
      });

      if (searchString == "") {
        const alldata = await getCount();
        setTotalCount(alldata.data.length);
      } else {
        setTotalCount(response.data.length);
      }
      if (response) {
        setPetOwners(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch pet owners:", error);
    }
  }

  async function handleShowPets(ownerId) {
    setVisiblePets((prev) => ({
      ...prev,
      [ownerId]: !prev[ownerId],
    }));

    if (!petsByOwner[ownerId]) {
      try {
        const response = await getPets(ownerId);
        setPetsByOwner((prev) => ({
          ...prev,
          [ownerId]: response.data,
        }));
      } catch (error) {
        console.error("Failed to fetch pets:", error);
      }
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const ownerData = {
      fullName,
      phoneNumber,
      email,
      address,
      password,
    };

    try {
      if (editingOwnerId) {
        await editPetOwner(editingOwnerId, {
          ...ownerData,
          id: editingOwnerId,
        });
      } else {
        await createPetOwner({
          ...ownerData,
          id: "00000000-0000-0000-0000-000000000000",
        });
      }

      setFullName("");
      setPhoneNumber("");
      setEmail("");
      setAddress("");
      setEditingOwnerId(null);
      fetchPetOwners();
    } catch (error) {
      console.error("Failed to submit pet owner:", error);
    }
  }

  const handleDeletePetOwner = async (ownerId) => {
    if (!window.confirm("Are you sure you want to delete this pet owner?"))
      return;

    try {
      await deletePetOwner(ownerId);
      fetchPetOwners();
    } catch (error) {
      console.error("Failed to delete pet owner:", error);
    }
  };

  const handleEdit = (owner) => {
    setFullName(owner.fullName);
    setPhoneNumber(owner.phoneNumber);
    setEmail(owner.email);
    setAddress(owner.address);
    setEditingOwnerId(owner.id);
  };

  function handleSort(column) {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "Asc" ? "Desc" : "Asc");
    } else {
      setSortColumn(column);
      setSortDirection("Asc");
    }
    setPage(1);
  }

  function handleSearch() {
    setPage(1);
    fetchPetOwners();
  }

  const totalPages = Math.ceil(totalCount / itemsPerPage);

  return (
    <div style={{ display: "flex", gap: "20px", padding: "20px" }}>
      <div style={{ flex: 1, maxWidth: "200px" }}>
        <h2>{editingOwnerId ? "Edit Pet Owner" : "Add Pet Owner"}</h2>
        <form onSubmit={handleSubmit}>
          <input
            placeholder="Full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <br />
          <input
            placeholder="Phone number"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
          />
          <br />
          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <br />
          <input
            placeholder="Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          <br />

          <input
            value={password}
            type="password"
            placeholder="Password"
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <br />

          <button type="submit">
            {editingOwnerId ? "Update Owner" : "Add Owner"}
          </button>
        </form>
      </div>

      <div style={{ flex: 2 }}>
        <h2>Pet Owners</h2>

        <div style={{ marginBottom: "10px" }}>
          <select
            value={searchColumn}
            onChange={(e) => setSearchColumn(e.target.value)}
          >
            <option value="full_Name">Full Name</option>
            <option value="phone_Number">Phone Number</option>
            <option value="email">Email</option>
            <option value="address">Address</option>
          </select>

          <input
            type="text"
            value={searchString}
            onChange={(e) => setSearchString(e.target.value)}
            placeholder="Search..."
            style={{ marginLeft: "5px" }}
          />

          <button onClick={handleSearch} style={{ marginLeft: "5px" }}>
            Search
          </button>

          <label style={{ marginLeft: "15px" }}>Items per page:</label>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setPage(1);
            }}
            style={{ marginLeft: "5px" }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
          <label> Items in table: {totalCount} </label>
        </div>

        <table border="1" cellPadding="10" width="100%">
          <thead>
            <tr>
              <th
                style={{ cursor: "pointer" }}
                onClick={() => handleSort("fullName")}
              >
                Full Name{" "}
                {sortColumn === "fullName"
                  ? sortDirection === "Asc"
                    ? "▲"
                    : "▼"
                  : ""}
              </th>
              <th
                style={{ cursor: "pointer" }}
                onClick={() => handleSort("phoneNumber")}
              >
                Phone Number{" "}
                {sortColumn === "phoneNumber"
                  ? sortDirection === "Asc"
                    ? "▲"
                    : "▼"
                  : ""}
              </th>
              <th
                style={{ cursor: "pointer" }}
                onClick={() => handleSort("email")}
              >
                Email{" "}
                {sortColumn === "email"
                  ? sortDirection === "Asc"
                    ? "▲"
                    : "▼"
                  : ""}
              </th>
              <th
                style={{ cursor: "pointer" }}
                onClick={() => handleSort("address")}
              >
                Address{" "}
                {sortColumn === "address"
                  ? sortDirection === "Asc"
                    ? "▲"
                    : "▼"
                  : ""}
              </th>
              <th>Pets</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {petOwners.map((owner) => (
              <React.Fragment key={owner.id}>
                <tr>
                  <td>{owner.fullName}</td>
                  <td>{owner.phoneNumber}</td>
                  <td>{owner.email}</td>
                  <td>{owner.address}</td>
                  <td>
                    <button onClick={() => handleShowPets(owner.id)}>
                      {visiblePets[owner.id] ? "Hide Pets" : "Show Pets"}
                    </button>
                  </td>
                  <td>
                    <button onClick={() => handleEdit(owner)}>Edit</button>
                    <button
                      onClick={() => handleDeletePetOwner(owner.id)}
                      style={{ color: "red" }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
                {visiblePets[owner.id] &&
                  petsByOwner[owner.id]?.map((pet) => (
                    <tr key={pet.id}>
                      <td colSpan={6}>
                        <strong>Name:</strong> {pet.name} <br />
                        <strong>Species:</strong> {pet.species || "N/A"} <br />
                        <strong>Breed:</strong> {pet.breed || "N/A"} <br />
                        <strong>Age:</strong>{" "}
                        {pet.birthDate
                          ? (() => {
                              const age =
                                date.getFullYear() -
                                new Date(pet.birthDate).getFullYear();
                              return age >= 0 ? age : "N/A";
                            })()
                          : "N/A"}
                      </td>
                    </tr>
                  ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>

        <div style={{ marginTop: "10px" }}>
          <button
            onClick={() => setPage(Math.max(page - 1, 1))}
            disabled={page === 1}
          >
            Prev
          </button>
          <span style={{ margin: "0 10px" }}>
            Page {page} / {totalPages || 1}
          </span>
          <button
            onClick={() => setPage(Math.min(page + 1, totalPages))}
            disabled={page === totalPages}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default PetOwner;
