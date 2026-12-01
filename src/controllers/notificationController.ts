import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const createContactNotification = async (req: Request, res: Response) => {
  const senderId = (req as any).user.id;
  const petId = Number(req.body.petId);
  if (!Number.isInteger(petId)) return res.status(400).json({ message: "Pet inválido" });

  try {
    const [sender, pet] = await Promise.all([
      prisma.user.findUnique({ where: { id: senderId }, select: { id: true, name: true, email: true, phone: true } }),
      prisma.pet.findUnique({ where: { id: petId }, select: { id: true, name: true, ownerId: true, status: true } }),
    ]);
    if (!sender || !pet) return res.status(404).json({ message: "Usuário ou pet não encontrado" });
    if (pet.ownerId === senderId) return res.status(400).json({ message: "Você não pode entrar em contato consigo mesmo" });
    if (!sender.phone) return res.status(400).json({ message: "Cadastre seu telefone no perfil antes de entrar em contato" });

    const message = pet.status === "AVAILABLE"
      ? `${sender.name} tem interesse em adotar ${pet.name} e gostaria de entrar em contato.`
      : `${sender.name} tem informações sobre ${pet.name} e gostaria de entrar em contato.`;

    const notification = await prisma.notification.create({
      data: { type: "PET_CONTACT", message, senderName: sender.name, senderEmail: sender.email, senderPhone: sender.phone, senderId, recipientId: pet.ownerId, petId: pet.id },
    });
    res.status(201).json(notification);
  } catch (error) {
    res.status(500).json({ message: "Não foi possível enviar o contato", error });
  }
};

export const listMyNotifications = async (req: Request, res: Response) => {
  try {
    const notifications = await prisma.notification.findMany({ where: { recipientId: (req as any).user.id }, orderBy: { createdAt: "desc" }, include: { pet: { select: { id: true, name: true, photoUrl: true } } } });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: "Não foi possível carregar as notificações", error });
  }
};

export const listSentNotifications = async (req: Request, res: Response) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { senderId: (req as any).user.id },
      orderBy: { createdAt: "desc" },
      include: { pet: { select: { id: true, name: true, photoUrl: true, status: true } } },
    });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: "Não foi possível carregar seus contatos", error });
  }
};
