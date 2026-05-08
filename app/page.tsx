"use client";

import { useRef, type FormEvent, type ReactNode } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";

import {
  horarioEstudioOptions,
  solicitudAuxilioSchema,
  tipoEstudioOptions,
  tipoSolicitudOptions,
  type SolicitudAuxilioFormInputs,
  type SolicitudAuxilioFormValues,
} from "./solicitud-auxilio-de-estudio.schema";

const baseFieldClass =
  "mt-1 block w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900";
const labelClass = "text-sm font-medium text-zinc-800";
const errorClass = "mt-1 text-sm text-red-600";
const sectionCardClass = "rounded-xl border border-zinc-200 bg-white p-5 sm:p-6";
const botonArchivoClass =
  "inline-flex items-center justify-center rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50";
const botonEliminarArchivoClass =
  "inline-flex items-center justify-center rounded-md border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-50";
const soloNumerosRegex = /[^0-9]/g;
const soloTextoRegex = /[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]/g;
const espaciosMultiplesRegex = / {2,}/g;
const espaciosInicialesRegex = /^ +/;

const limpiarSoloNumeros = (valor: string) => valor.replace(soloNumerosRegex, "");

const limpiarSoloTexto = (valor: string) =>
  valor
    .replace(soloTextoRegex, "")
    .replace(espaciosInicialesRegex, "")
    .replace(espaciosMultiplesRegex, " ");

const manejarEntradaNumerica = (event: FormEvent<HTMLInputElement>) => {
  const valorLimpio = limpiarSoloNumeros(event.currentTarget.value);

  if (valorLimpio !== event.currentTarget.value) {
    event.currentTarget.value = valorLimpio;
  }
};

const manejarEntradaTexto = (event: FormEvent<HTMLInputElement>) => {
  const valorLimpio = limpiarSoloTexto(event.currentTarget.value);

  if (valorLimpio !== event.currentTarget.value) {
    event.currentTarget.value = valorLimpio;
  }
};

const formatearTamanoArchivo = (bytes: number) => {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

function FieldShell({
  label,
  htmlFor,
  error,
  className = "",
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className={errorClass} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function SeccionTarjeta({
  titulo,
  descripcion,
  children,
}: {
  titulo: string;
  descripcion: string;
  children: ReactNode;
}) {
  return (
    <section className={sectionCardClass}>
      <header className="mb-5">
        <h2 className="text-lg font-semibold tracking-wide text-zinc-900">
          {titulo}
        </h2>
        <p className="mt-1 text-sm text-zinc-600">{descripcion}</p>
      </header>
      {children}
    </section>
  );
}

export default function Home() {
  const {
    register,
    handleSubmit,
    control,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<SolicitudAuxilioFormInputs, undefined, SolicitudAuxilioFormValues>({
    resolver: zodResolver(solicitudAuxilioSchema),
    defaultValues: {
      tipoSolicitud: "",
      cedulaSolicitante: "",
      solicitadoPor: "",
      cargo: "",
      fechaIngreso: "",
      salario: undefined,
      tipoEstudios: "",
      programaCarrera: "",
      universidadInstitucion: "",
      fechaInicio: "",
      semestresDuracion: undefined,
      horarioEstudios: "",
      valorMatricula: undefined,
      valorAuxilioSolicitado: undefined,
      soportes: undefined,
    },
  });

  const soportesRegistro = register("soportes");
  const soporteInputRef = useRef<HTMLInputElement | null>(null);
  const soportesSeleccionados = useWatch({ control, name: "soportes" });
  const archivoSoporte = soportesSeleccionados?.item(0) ?? undefined;

  const abrirSelectorSoporte = () => {
    soporteInputRef.current?.click();
  };

  const cambiarArchivoSoporte = () => {
    if (soporteInputRef.current) {
      soporteInputRef.current.value = "";
      soporteInputRef.current.click();
    }
  };

  const eliminarArchivoSoporte = () => {
    resetField("soportes");

    if (soporteInputRef.current) {
      soporteInputRef.current.value = "";
    }
  };

  const onSubmit = async (data: SolicitudAuxilioFormValues) => {
    const formData = new FormData();

    // Agregar campos
    formData.append('tipoSolicitud', data.tipoSolicitud);
    formData.append('cedulaSolicitante', data.cedulaSolicitante);
    formData.append('solicitadoPor', data.solicitadoPor);
    formData.append('cargo', data.cargo);
    formData.append('fechaIngreso', data.fechaIngreso);
    formData.append('salario', String(data.salario));
    formData.append('tipoEstudios', data.tipoEstudios);
    formData.append('programaCarrera', data.programaCarrera);
    formData.append('universidadInstitucion', data.universidadInstitucion);
    formData.append('fechaInicio', data.fechaInicio);
    formData.append('semestresDuracion', String(data.semestresDuracion));
    formData.append('horarioEstudios', data.horarioEstudios);
    formData.append('valorMatricula', String(data.valorMatricula));
    formData.append('valorAuxilioSolicitado', String(data.valorAuxilioSolicitado));

    if (data.soportes && data.soportes.length > 0) {
      formData.append('soportes', data.soportes[0]);
    }

    // Para console.log, crear un objeto con el nombre del archivo
    const logData = {
      ...data,
      soportes: data.soportes?.item(0)?.name || null,
    };

    console.log('Datos del formulario:', JSON.stringify(logData, null, 2));

    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        alert('Datos guardados en respuestas campos.json');
      } else {
        alert('Error al guardar');
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-100 px-4 py-8 text-zinc-900">
      <section className="mx-auto w-full max-w-6xl rounded-lg border border-zinc-300 bg-white p-6 sm:p-8">
        <header className="border-b border-zinc-200 pb-4">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-semibold tracking-wide">DROMOS</p>
            <p className="text-sm text-zinc-600">GESTIÓN DE TALENTO HUMANO</p>
            <h1 className="text-xl font-semibold">
              SOLICITUD DE AUXILIO DE ESTUDIO
            </h1>
          </div>

          <dl className="mt-4 grid gap-3 text-sm text-zinc-700 sm:grid-cols-3">
            <div>
              <dt className="font-medium">Código</dt>
              <dd>GTH-F024</dd>
            </div>
            <div>
              <dt className="font-medium">Fecha</dt>
              <dd>2025-12-10</dd>
            </div>
            <div>
              <dt className="font-medium">Versión</dt>
              <dd>04</dd>
            </div>
          </dl>
        </header>

        <form className="mt-6 space-y-6" onSubmit={handleSubmit(onSubmit)} noValidate>
          <SeccionTarjeta
            titulo="INFORMACIÓN GENERAL"
            descripcion="Registre los datos principales del solicitante."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <FieldShell
                label="Tipo de solicitud"
                htmlFor="tipoSolicitud"
                error={errors.tipoSolicitud?.message}
              >
                <select
                  id="tipoSolicitud"
                  className={baseFieldClass}
                  aria-invalid={Boolean(errors.tipoSolicitud)}
                  aria-describedby={
                    errors.tipoSolicitud ? "tipoSolicitud-error" : undefined
                  }
                  {...register("tipoSolicitud")}
                >
                  <option value="">Seleccione una opción</option>
                  {tipoSolicitudOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </FieldShell>

              <FieldShell
                label="Cédula solicitante"
                htmlFor="cedulaSolicitante"
                error={errors.cedulaSolicitante?.message}
              >
                <input
                  id="cedulaSolicitante"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  className={baseFieldClass}
                  aria-invalid={Boolean(errors.cedulaSolicitante)}
                  aria-describedby={
                    errors.cedulaSolicitante
                      ? "cedulaSolicitante-error"
                      : undefined
                  }
                  {...register("cedulaSolicitante", {
                    setValueAs: (value) =>
                      limpiarSoloNumeros(String(value ?? "")),
                  })}
                  onInput={manejarEntradaNumerica}
                />
              </FieldShell>

              <FieldShell
                label="Solicitado por"
                htmlFor="solicitadoPor"
                error={errors.solicitadoPor?.message}
                className="md:col-span-2"
              >
                <input
                  id="solicitadoPor"
                  type="text"
                  className={baseFieldClass}
                  aria-invalid={Boolean(errors.solicitadoPor)}
                  aria-describedby={
                    errors.solicitadoPor ? "solicitadoPor-error" : undefined
                  }
                  {...register("solicitadoPor", {
                    setValueAs: (value) => limpiarSoloTexto(String(value ?? "")),
                  })}
                  onInput={manejarEntradaTexto}
                />
              </FieldShell>

              <FieldShell
                label="Cargo"
                htmlFor="cargo"
                error={errors.cargo?.message}
                className="md:col-span-2"
              >
                <input
                  id="cargo"
                  type="text"
                  className={baseFieldClass}
                  aria-invalid={Boolean(errors.cargo)}
                  aria-describedby={errors.cargo ? "cargo-error" : undefined}
                  {...register("cargo", {
                    setValueAs: (value) => limpiarSoloTexto(String(value ?? "")),
                  })}
                  onInput={manejarEntradaTexto}
                />
              </FieldShell>

              <FieldShell
                label="Fecha de ingreso"
                htmlFor="fechaIngreso"
                error={errors.fechaIngreso?.message}
              >
                <input
                  id="fechaIngreso"
                  type="date"
                  className={baseFieldClass}
                  aria-invalid={Boolean(errors.fechaIngreso)}
                  aria-describedby={
                    errors.fechaIngreso ? "fechaIngreso-error" : undefined
                  }
                  {...register("fechaIngreso")}
                />
              </FieldShell>

              <FieldShell
                label="Salario"
                htmlFor="salario"
                error={errors.salario?.message}
              >
                <input
                  id="salario"
                  type="text"
                  inputMode="numeric"
                  className={baseFieldClass}
                  aria-invalid={Boolean(errors.salario)}
                  aria-describedby={errors.salario ? "salario-error" : undefined}
                  {...register("salario", {
                    setValueAs: (value) =>
                      limpiarSoloNumeros(String(value ?? "")),
                  })}
                  onInput={manejarEntradaNumerica}
                />
              </FieldShell>
            </div>
          </SeccionTarjeta>

          <SeccionTarjeta
            titulo="INFORMACIÓN DEL ESTUDIO"
            descripcion="Registre la información académica y económica del auxilio solicitado."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <FieldShell
                label="Tipo de estudios"
                htmlFor="tipoEstudios"
                error={errors.tipoEstudios?.message}
              >
                <select
                  id="tipoEstudios"
                  className={baseFieldClass}
                  aria-invalid={Boolean(errors.tipoEstudios)}
                  aria-describedby={
                    errors.tipoEstudios ? "tipoEstudios-error" : undefined
                  }
                  {...register("tipoEstudios")}
                >
                  <option value="">Seleccione una opción</option>
                  {tipoEstudioOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </FieldShell>

              <FieldShell
                label="Programa o carrera inscrita"
                htmlFor="programaCarrera"
                error={errors.programaCarrera?.message}
                className="md:col-span-2"
              >
                <input
                  id="programaCarrera"
                  type="text"
                  className={baseFieldClass}
                  aria-invalid={Boolean(errors.programaCarrera)}
                  aria-describedby={
                    errors.programaCarrera ? "programaCarrera-error" : undefined
                  }
                  {...register("programaCarrera", {
                    setValueAs: (value) => limpiarSoloTexto(String(value ?? "")),
                  })}
                  onInput={manejarEntradaTexto}
                />
              </FieldShell>

              <FieldShell
                label="Nombre universidad o institución de educación superior"
                htmlFor="universidadInstitucion"
                error={errors.universidadInstitucion?.message}
                className="md:col-span-2"
              >
                <input
                  id="universidadInstitucion"
                  type="text"
                  className={baseFieldClass}
                  aria-invalid={Boolean(errors.universidadInstitucion)}
                  aria-describedby={
                    errors.universidadInstitucion
                      ? "universidadInstitucion-error"
                      : undefined
                  }
                  {...register("universidadInstitucion", {
                    setValueAs: (value) => limpiarSoloTexto(String(value ?? "")),
                  })}
                  onInput={manejarEntradaTexto}
                />
              </FieldShell>

              <FieldShell
                label="Fecha de inicio"
                htmlFor="fechaInicio"
                error={errors.fechaInicio?.message}
              >
                <input
                  id="fechaInicio"
                  type="date"
                  className={baseFieldClass}
                  aria-invalid={Boolean(errors.fechaInicio)}
                  aria-describedby={
                    errors.fechaInicio ? "fechaInicio-error" : undefined
                  }
                  {...register("fechaInicio")}
                />
              </FieldShell>

              <FieldShell
                label="Semestres de duración"
                htmlFor="semestresDuracion"
                error={errors.semestresDuracion?.message}
              >
                <input
                  id="semestresDuracion"
                  type="text"
                  inputMode="numeric"
                  className={baseFieldClass}
                  aria-invalid={Boolean(errors.semestresDuracion)}
                  aria-describedby={
                    errors.semestresDuracion
                      ? "semestresDuracion-error"
                      : undefined
                  }
                  {...register("semestresDuracion", {
                    setValueAs: (value) =>
                      limpiarSoloNumeros(String(value ?? "")),
                  })}
                  onInput={manejarEntradaNumerica}
                />
              </FieldShell>

              <FieldShell
                label="Horario de estudios"
                htmlFor="horarioEstudios"
                error={errors.horarioEstudios?.message}
              >
                <select
                  id="horarioEstudios"
                  className={baseFieldClass}
                  aria-invalid={Boolean(errors.horarioEstudios)}
                  aria-describedby={
                    errors.horarioEstudios ? "horarioEstudios-error" : undefined
                  }
                  {...register("horarioEstudios")}
                >
                  <option value="">Seleccione una opción</option>
                  {horarioEstudioOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </FieldShell>

              <FieldShell
                label="Valor de la matrícula"
                htmlFor="valorMatricula"
                error={errors.valorMatricula?.message}
              >
                <input
                  id="valorMatricula"
                  type="text"
                  inputMode="numeric"
                  className={baseFieldClass}
                  aria-invalid={Boolean(errors.valorMatricula)}
                  aria-describedby={
                    errors.valorMatricula ? "valorMatricula-error" : undefined
                  }
                  {...register("valorMatricula", {
                    setValueAs: (value) =>
                      limpiarSoloNumeros(String(value ?? "")),
                  })}
                  onInput={manejarEntradaNumerica}
                />
              </FieldShell>

              <FieldShell
                label="Valor de auxilio solicitado"
                htmlFor="valorAuxilioSolicitado"
                error={errors.valorAuxilioSolicitado?.message}
              >
                <input
                  id="valorAuxilioSolicitado"
                  type="text"
                  inputMode="numeric"
                  className={baseFieldClass}
                  aria-invalid={Boolean(errors.valorAuxilioSolicitado)}
                  aria-describedby={
                    errors.valorAuxilioSolicitado
                      ? "valorAuxilioSolicitado-error"
                      : undefined
                  }
                  {...register("valorAuxilioSolicitado", {
                    setValueAs: (value) =>
                      limpiarSoloNumeros(String(value ?? "")),
                  })}
                  onInput={manejarEntradaNumerica}
                />
              </FieldShell>

              <FieldShell
                label="Cargar soportes"
                htmlFor="soportes"
                error={errors.soportes?.message}
                className="md:col-span-2"
              >
                <input
                  id="soportes"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                  className="sr-only"
                  aria-invalid={Boolean(errors.soportes)}
                  aria-describedby={errors.soportes ? "soportes-error" : "soportes-ayuda"}
                  {...soportesRegistro}
                  ref={(element) => {
                    soportesRegistro.ref(element);
                    soporteInputRef.current = element;
                  }}
                />

                <div className="mt-2 rounded-lg border border-zinc-300 bg-zinc-50 p-4">
                  {archivoSoporte ? (
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-zinc-900">
                          {archivoSoporte.name}
                        </p>
                        <p className="mt-1 text-sm text-zinc-600">
                          Tamaño: {formatearTamanoArchivo(archivoSoporte.size)}
                        </p>
                        <p id="soportes-ayuda" className="mt-1 text-xs text-zinc-500">
                          PDF, JPG, JPEG o PNG. Máximo 1 archivo.
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className={botonArchivoClass}
                          onClick={cambiarArchivoSoporte}
                        >
                          Cambiar archivo
                        </button>
                        <button
                          type="button"
                          className={botonEliminarArchivoClass}
                          onClick={eliminarArchivoSoporte}
                        >
                          Eliminar archivo
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm font-medium text-zinc-900">
                          Seleccione un archivo PDF, JPG o PNG
                        </p>
                        <p id="soportes-ayuda" className="mt-1 text-sm text-zinc-600">
                          Máximo 1 archivo.
                        </p>
                      </div>

                      <button
                        type="button"
                        className={botonArchivoClass}
                        onClick={abrirSelectorSoporte}
                      >
                        Seleccionar archivo
                      </button>
                    </div>
                  )}
                </div>
              </FieldShell>
            </div>
          </SeccionTarjeta>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              Enviar solicitud
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
