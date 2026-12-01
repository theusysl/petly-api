//src/controllers/petController.ts

import { Request, Response } from "express";
import { PrismaClient, PetStatus } from "@prisma/client";

const prisma = new PrismaClient();

export const getPetWhatsapp = async (req: Request, res: Response) => {
  const petId = Number(req.params.id);
  if (!Number.isInteger(petId)) return res.status(400).json({ message: "Pet inválido" });
  try {
    const pet = await prisma.pet.findUnique({ where: { id: petId }, select: { name: true, ownerId: true, owner: { select: { phone: true } } } });
    if (!pet) return res.status(404).json({ message: "Pet não encontrado" });
    if ((req as any).user.id === pet.ownerId) return res.status(400).json({ message: "Você não pode contatar a si mesmo" });
    if (!pet.owner.phone) return res.status(400).json({ message: "O responsável ainda não cadastrou um telefone" });
    const digits = pet.owner.phone.replace(/\D/g, "");
    const phone = digits.startsWith("55") ? digits : `55${digits}`;
    const message = encodeURIComponent(`Olá! Tenho interesse em conversar sobre o ${pet.name} anunciado no Petly.`);
    res.json({ url: `https://wa.me/${phone}?text=${message}` });
  } catch (error) {
    res.status(500).json({ message: "Não foi possível abrir o WhatsApp", error });
  }
};

// Criar pet
export const createPet = async (req: Request, res: Response) => {
  // 1. Pega os dados do pet do body (sem ownerId)
  const {
    name,
    species,
    breed,
    age,
    description,
    status,
    photoUrl,
    photoUrls,
    latitude,
    longitude,
    state,
    city,
    neighborhood,
  } = req.body;
  // 2. Pega o ID do usuário logado (dono) a partir do token
  const ownerId = (req as any).user.id;

  try {
    const pet = await prisma.pet.create({
      data: {
        name,
        species,
        breed,
        age,
        description,
        status: status as PetStatus,
        ownerId,
        photoUrl,
        photoUrls: photoUrls ?? (photoUrl ? [photoUrl] : []),
        latitude,
        longitude,
        state,
        city,
        neighborhood,
      },
    });

    res.status(201).json(pet);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erro ao criar pet", error });
  }
};

// Listar todos os pets
export const getPets = async (req: Request, res: Response) => {
  try {
    const pets = await prisma.pet.findMany({
      include: {
        owner: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });

    res.json(pets);
  } catch (error) {
    res.status(500).json({ message: "Erro ao listar pets", error });
  }
};

// Buscar pet por ID
export const getPetById = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const pet = await prisma.pet.findUnique({
      where: { id: Number(id) },
      include: {
        owner: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });

    if (!pet) return res.status(404).json({ message: "Pet não encontrado" });

    res.json(pet);
  } catch (error) {
    res.status(500).json({ message: "Erro ao buscar pet", error });
  }
};

// Atualizar pet
export const updatePet = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { 
    name, species, breed, age, description, status,
    photoUrl, photoUrls, latitude, longitude, state, city, neighborhood
  } = req.body;
  const user = (req as any).user; // Pegamos o usuário logado

  try {
    // 1. Buscamos o pet no banco
    const pet = await prisma.pet.findUnique({
      where: { id: Number(id) },
    });

    // 2. Verificamos se o pet existe
    if (!pet) {
      return res.status(404).json({ message: "Pet não encontrado" });
    }

    // 3. LÓGICA DE AUTORIZAÇÃO: Verificamos se o usuário é o dono ou um admin
    if (pet.ownerId !== user.id && user.role !== "ADMIN") {
      return res
        .status(403)
        .json({
          message:
            "Acesso negado. Você não tem permissão para editar este pet.",
        });
    }

    // 4. Se a autorização passar, atualizamos o pet
    const updatedPet = await prisma.pet.update({
      where: { id: Number(id) },
      data: {
        name,
        species,
        breed,
        age,
        description,
        status: status as PetStatus,
        photoUrl,
        ...(photoUrls ? { photoUrls, photoUrl: photoUrls[0] } : {}),
        latitude,
        longitude,
        state,
        city,
        neighborhood
      },
    });

    res.json(updatedPet);
  } catch (error) {
    res.status(500).json({ message: "Erro ao atualizar pet", error });
  }
};

// Deletar pet
export const deletePet = async (req: Request, res: Response) => {
  const { id } = req.params;
  const user = (req as any).user; // Pegamos o usuário logado

  try {
    // 1. Buscamos o pet no banco
    const pet = await prisma.pet.findUnique({
      where: { id: Number(id) },
    });

    // 2. Verificamos se o pet existe
    if (!pet) {
      return res.status(404).json({ message: "Pet não encontrado" });
    }

    // 3. LÓGICA DE AUTORIZAÇÃO: Verificamos se o usuário é o dono ou um admin
    if (pet.ownerId !== user.id && user.role !== "ADMIN") {
      return res
        .status(403)
        .json({
          message:
            "Acesso negado. Você não tem permissão para deletar este pet.",
        });
    }

    // 4. Se a autorização passar, deletamos o pet
    await prisma.pet.delete({
      where: { id: Number(id) },
    });

    res.json({ message: "Pet deletado com sucesso" });
  } catch (error) {
    res.status(500).json({ message: "Erro ao deletar pet", error });
  }
};
