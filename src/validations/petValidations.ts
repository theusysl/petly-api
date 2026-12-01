// src/validations/petValidations.ts

import { z } from "zod";

const STATUS_VALUES = ["AVAILABLE", "ADOPTED", "LOST", "FOUND"] as const;
const photoUrlsSchema = z.array(z.string().refine((value) => value.startsWith("data:image/") || /^https?:\/\//.test(value), "Imagem inválida")).max(8, "Você pode adicionar no máximo 8 fotos").optional();

export const createPetSchema = z.object({
  body: z.object({
    name: z.string().min(1, "O nome é obrigatório").min(2),
    species: z.string().min(1, "A espécie é obrigatória"),
    breed: z.string().optional(),
    age: z.number().min(0),
    description: z.string().optional(),
    status: z.enum(STATUS_VALUES),
    photoUrl: z.string().refine((value) => value === "" || value.startsWith("data:image/") || /^https?:\/\//.test(value), "Imagem inválida").optional(),
    photoUrls: photoUrlsSchema,
    latitude: z.number().optional(),
    longitude: z.number().optional(),
    state: z.string().max(100).optional(),
    city: z.string().max(100).optional(),
    neighborhood: z.string().max(100).optional(),
  }),
});

export const updatePetSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, "ID inválido"),
  }),
  body: z.object({
    name: z.string().min(2).optional(),
    species: z.string().optional(),
    breed: z.string().optional(),
    age: z.number().min(0).optional(),
    description: z.string().optional(),
    status: z.enum(STATUS_VALUES).optional(),
    photoUrl: z.string().refine((value) => value === "" || value.startsWith("data:image/") || /^https?:\/\//.test(value), "Imagem inválida").optional(),
    photoUrls: photoUrlsSchema,
    latitude: z.number().optional(),
    longitude: z.number().optional(),
    state: z.string().max(100).optional(),
    city: z.string().max(100).optional(),
    neighborhood: z.string().max(100).optional(),
  }).partial(),
});

export const petIdSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, "ID inválido"),
  }),
});
