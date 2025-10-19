import api from "./api.js";

export const getPetOwners = async ({
  page = 1,
  itemsPerPage = 10,
  sortBy = "fullName",
  sortDirection = "Asc",
  filterBy = "",
  filter = "",
} = {}) => {
  const query = new URLSearchParams();

  query.append("Page", page);
  query.append("ItemsPerPage", itemsPerPage);
  query.append("SortBy", sortBy);
  query.append("SortDirection", sortDirection);

  if (filterBy && filter) {
    query.append("FilterBy", filterBy);
    query.append("Filter", filter);
  }

  return api.get(`/PetOwner?${query.toString()}`);
};

export const getCount = async ({} = {}) => {
  return api.get(`/PetOwner`);
};

export const getPetOwner = async (ownerId) => {
    return api.get(`/PetOwner/${ownerId}`)
};

export const createPetOwner = async (petOwner) => {
  return api.post("/PetOwner/Create", petOwner);
};

export const editPetOwner = async (ownerId, petOwner) => {
  return api.put(`/PetOwner/Update/${ownerId}`, petOwner);
};

export const deletePetOwner = async (ownerId) => {
  return api.delete(`/PetOwner/Delete/${ownerId}`);
};

export const getPets = async (ownerId) => {
  return api.get(`/owner/${ownerId}/pet`);
};
