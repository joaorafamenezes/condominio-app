import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Informe o e-mail.")
  .email("Informe um e-mail válido.")
  .max(160, "O e-mail deve ter no máximo 160 caracteres.");

export const fullNameSchema = z
  .string()
  .trim()
  .min(1, "Informe o nome completo.")
  .max(120, "O nome deve ter no máximo 120 caracteres.")
  .refine((value) => value.split(/\s+/).filter(Boolean).length >= 2, {
    message: "Informe pelo menos um nome e um sobrenome.",
  });

export const phoneSchema = z
  .string()
  .trim()
  .min(1, "Informe o telefone.")
  .max(20, "O telefone deve ter no máximo 20 caracteres.")
  .refine((value) => value.replace(/\D/g, "").length >= 10, {
    message: "O telefone precisa ter pelo menos 10 dígitos.",
  });

export const unitSchema = z
  .string()
  .trim()
  .min(1, "Informe a torre/apartamento.")
  .max(80, "A torre/apartamento deve ter no máximo 80 caracteres.");

export const passwordSchema = z
  .string()
  .min(8, "A senha deve ter no mínimo 8 caracteres.");

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}
