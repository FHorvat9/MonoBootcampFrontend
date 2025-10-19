import React, { useState, useEffect, useRef } from "react";

export default function PetCreateForm({ onCreate, onCancel, owners }) {
  const [formData, setFormData] = useState({
    name: "",
    species: "",
    breed: "",
    birthDate: "",
    ownerId: "",
  });

  const [ownerSearch, setOwnerSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  let filteredOwners = [];

  if (Array.isArray(owners)) {
    filteredOwners = owners.filter((owner) =>
      owner.fullName.toLowerCase().includes(ownerSearch.toLowerCase())
    );
  } else if (owners && typeof owners === "object") {
    filteredOwners = [owners];
  }

  useEffect(() => {
    if (owners && !Array.isArray(owners)) {
      setOwnerSearch(owners.fullName);
      setFormData((prev) => ({ ...prev, ownerId: owners.id }));
    }
  }, [owners]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleSearchChange(e) {
    setOwnerSearch(e.target.value);
    setShowDropdown(true);
  }

  function selectOwner(owner) {
    setFormData((prev) => ({ ...prev, ownerId: owner.id }));
    setOwnerSearch(owner.fullName);
    setShowDropdown(false);
  }

  function handleSubmit() {
    const { name, species, breed, birthDate, ownerId } = formData;
    if (!name || !species || !breed || !birthDate || !ownerId) {
      alert("All fields are required.");
      return;
    }

    if (birthDate > new Date().toISOString().split("T")[0]) {
      alert("Birth date cannot be in the future.");
      return;
    }

    onCreate(formData);
    setFormData({
      name: "",
      species: "",
      breed: "",
      birthDate: "",
      ownerId: "",
    });
    setOwnerSearch("");
  }

  return (
    <div id="formContainer">
      <h3>Create New Pet</h3>

      <input
        type="text"
        name="name"
        placeholder="Name"
        value={formData.name}
        onChange={handleChange}
      />
      <input
        type="text"
        name="species"
        placeholder="Species"
        value={formData.species}
        onChange={handleChange}
      />
      <input
        type="text"
        name="breed"
        placeholder="Breed"
        value={formData.breed}
        onChange={handleChange}
      />
      <input
        type="date"
        name="birthDate"
        max={new Date().toISOString().split("T")[0]}
        value={formData.birthDate}
        onChange={handleChange}
      />

      <div className="dropdown" ref={dropdownRef}>
        <input
          className="owner-search"
          type="text"
          placeholder="Search owner"
          value={ownerSearch}
          onChange={handleSearchChange}
          onFocus={() => setShowDropdown(true)}
        />
        {showDropdown && filteredOwners.length > 0 && (
          <ul className="dropdown-list">
            {filteredOwners.map((owner) => (
              <li
                key={owner.id}
                onClick={() => selectOwner(owner)}
                className="dropdown-item"
              >
                {owner.fullName}
              </li>
            ))}
          </ul>
        )}
        {showDropdown && filteredOwners.length === 0 && (
          <ul className="dropdown-list">
            <li className="dropdown-item">No owners found</li>
          </ul>
        )}
      </div>

      <button onClick={handleSubmit}>Create</button>
      <button onClick={onCancel} style={{ marginLeft: "10px" }}>
        Cancel
      </button>
    </div>
  );
}
