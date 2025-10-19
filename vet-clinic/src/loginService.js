import api from "./api.js";

export const registerVet = (vet) => {
  return api.post(`vet/register`, vet);
};

export const loginVet = (email, password) => {
  return api.post(`vet/login`, email, password);
};

export const registerOwner = (petOwner) => {
  return api.post(`PetOwner/register`, petOwner);
};

export const loginOwner = (email, password) => {
  return api.post(`PetOwner/login`, email, password);
};