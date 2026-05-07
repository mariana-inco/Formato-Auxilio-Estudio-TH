import { z } from "zod";

export const tipoEstudioOptions = [
  "Técnico",
  "Tecnólogo",
  "Profesional",
  "Especialización",
  "Escolares (para los hijos)",
] as const;

export const horarioEstudioOptions = [
  "Diurno",
  "Nocturno",
] as const;

export const tipoSolicitudOptions = ["Solicitud", "Renovación"] as const;

const supportMimeTypes = [
  "application/pdf",
  "image/jpeg",
  "image/png",
] as const;

const supportExtensions = [".pdf", ".jpg", ".jpeg", ".png"] as const;

const toNumber = (value: unknown) => {
  if (typeof value === "number") {
    return Number.isNaN(value) ? undefined : value;
  }

  if (typeof value === "string") {
    const trimmedValue = value.trim();

    if (trimmedValue === "") {
      return undefined;
    }

    const parsedValue = Number(trimmedValue);
    return Number.isNaN(parsedValue) ? undefined : parsedValue;
  }

  return value;
};

const requiredTextSchema = (message: string) =>
  z.string({ error: message }).trim().min(1, message);

const requiredSelectSchema = (options: readonly string[], message: string) =>
  z
    .string({ error: message })
    .min(1, message)
    .refine((value) => options.includes(value), { message });

const requiredPositiveNumberSchema = (
  requiredMessage: string,
  positiveMessage: string,
) => z.preprocess(toNumber, z.number({ error: requiredMessage }).positive(positiveMessage));

const requiredIntegerRangeSchema = (
  requiredMessage: string,
  minimum: number,
  maximum: number,
  minimumMessage: string,
  maximumMessage: string,
) =>
  z.preprocess(
    toNumber,
    z
      .number({ error: requiredMessage })
      .int("El valor debe ser un número entero")
      .min(minimum, minimumMessage)
      .max(maximum, maximumMessage),
  );

const isSupportedSupportFile = (file: File) => {
  const normalizedName = file.name.toLowerCase();

  return (
    supportMimeTypes.includes(file.type as (typeof supportMimeTypes)[number]) ||
    supportExtensions.some((extension) => normalizedName.endsWith(extension))
  );
};

const supportsSchema = z
  .custom<FileList | undefined>(
    (value) =>
      value === undefined ||
      (typeof FileList !== "undefined" && value instanceof FileList),
    {
      error: "Debe cargar al menos un archivo",
    },
  )
  .superRefine((files, ctx) => {
    if (!files || files.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Debe cargar al menos un archivo",
      });
      return;
    }

    if (files.length > 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Solo se permite un archivo",
      });
      return;
    }

    if (!Array.from(files).every(isSupportedSupportFile)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Solo se permiten archivos PDF, JPG, JPEG y PNG",
      });
    }
  });

export const solicitudAuxilioSchema = z
  .object({
    tipoSolicitud: requiredSelectSchema(
      tipoSolicitudOptions,
      "Seleccione un tipo de solicitud",
    ),
    cedulaSolicitante: z
      .string({ error: "La cédula del solicitante es obligatoria" })
      .trim()
      .min(1, "La cédula del solicitante es obligatoria")
      .regex(/^\d+$/, "La cédula del solicitante solo puede contener números")
      .min(5, "La cédula del solicitante debe tener mínimo 5 dígitos")
      .max(15, "La cédula del solicitante debe tener máximo 15 dígitos"),
    solicitadoPor: requiredTextSchema("El campo Solicitado por es obligatorio"),
    cargo: requiredTextSchema("El campo Cargo es obligatorio"),
    fechaIngreso: z
      .string({ error: "La fecha de ingreso es obligatoria" })
      .min(1, "La fecha de ingreso es obligatoria"),
    salario: requiredPositiveNumberSchema(
      "El salario es obligatorio",
      "El salario debe ser mayor a 0",
    ),
    tipoEstudios: requiredSelectSchema(
      tipoEstudioOptions,
      "Seleccione un tipo de estudios",
    ),
    programaCarrera: requiredTextSchema(
      "El programa o carrera inscrita es obligatorio",
    ),
    universidadInstitucion: requiredTextSchema(
      "El nombre de la universidad o institución de educación superior es obligatorio",
    ),
    fechaInicio: z
      .string({ error: "La fecha de inicio es obligatoria" })
      .min(1, "La fecha de inicio es obligatoria"),
    semestresDuracion: requiredIntegerRangeSchema(
      "Los semestres de duración son obligatorios",
      1,
      20,
      "Los semestres de duración deben ser al menos 1",
      "Los semestres de duración deben ser máximo 20",
    ),
    horarioEstudios: requiredSelectSchema(
      horarioEstudioOptions,
      "Seleccione un horario de estudios",
    ),
    valorMatricula: requiredPositiveNumberSchema(
      "El valor de la matrícula es obligatorio",
      "El valor de la matrícula debe ser mayor a 0",
    ),
    valorAuxilioSolicitado: requiredPositiveNumberSchema(
      "El valor de auxilio solicitado es obligatorio",
      "El valor de auxilio solicitado debe ser mayor a 0",
    ),
    soportes: supportsSchema,
  })
  .superRefine((data, ctx) => {
    if (data.valorAuxilioSolicitado > data.valorMatricula) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["valorAuxilioSolicitado"],
        message:
          "El valor de auxilio solicitado no puede ser mayor al valor de la matrícula",
      });
    }
  });

export type SolicitudAuxilioFormInputs = z.input<typeof solicitudAuxilioSchema>;

export type SolicitudAuxilioFormValues = z.output<typeof solicitudAuxilioSchema>;
