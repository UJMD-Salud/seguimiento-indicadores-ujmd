import { supabase } from "./supabaseClient.js";

export function indicadorAplicaAPlan(indicador, tipoIntervencion) {
  if (!indicador || !tipoIntervencion) return true;
  if (tipoIntervencion === "nueva") return Boolean(indicador.aplica_nueva);
  if (tipoIntervencion === "actualizada") return Boolean(indicador.aplica_actualizada);
  if (tipoIntervencion === "redisenada") return Boolean(indicador.aplica_redisenada);
  return true;
}

export async function listarIndicadoresCatalogo() {
  const { data, error } = await supabase
    .from("indicadores_catalogo")
    .select(`
      id,
      codigo_categoria,
      nombre_categoria,
      numero_indicador,
      titulo_indicador,
      proposito,
      aplica_nueva,
      aplica_actualizada,
      aplica_redisenada,
      instrumento_referencia,
      criterios_evidencia,
      vigente
    `)
    .eq("vigente", true)
    .order("numero_indicador", { ascending: true });

  if (error) {
    throw new Error(`Error al consultar catálogo de indicadores: ${error.message}`);
  }
  return data || [];
}

export async function listarEvidenciasSeguimiento(seguimientoPlanCicloId) {
  const { data, error } = await supabase
    .from("actividades_evidencias")
    .select(`
      id,
      codigo_evidencia,
      actividad_evidencia,
      responsable_nombre,
      responsable_correo,
      fecha_meta,
      estado,
      url_evidencia_drive,
      criterio_tecnico_notas,
      actualizado_en,
      indicador_id,
      indicadores_catalogo (
        codigo_categoria,
        nombre_categoria,
        numero_indicador,
        titulo_indicador
      )
    `)
    .eq("seguimiento_plan_ciclo_id", seguimientoPlanCicloId)
    .order("codigo_evidencia", { ascending: true });

  if (error) {
    throw new Error(`Error al listar evidencias: ${error.message}`);
  }
  return data || [];
}

export async function actualizarEvidencia(id, campos) {
  const payload = {
    ...campos,
    actualizado_en: new Date().toISOString()
  };

  const { data, error } = await supabase
    .from("actividades_evidencias")
    .update(payload)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(`Error al actualizar evidencia: ${error.message}`);
  }
  return data;
}

export async function agregarObservacion(actividadEvidenciaId, autorNombre, rolAutor, comentario) {
  const { data, error } = await supabase
    .from("observaciones_revision")
    .insert({
      actividad_evidencia_id: actividadEvidenciaId,
      autor_nombre: autorNombre,
      rol_autor: rolAutor,
      comentario,
      resuelta: false
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Error al registrar observación: ${error.message}`);
  }
  return data;
}
