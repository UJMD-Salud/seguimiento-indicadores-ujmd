import { supabase } from "./supabaseClient.js";

export async function listarCiclos() {
  const { data, error } = await supabase
    .from("ciclos_seguimiento")
    .select("id, anio, etiqueta_ciclo, fecha_inicio, fecha_corte_consolidacion, activo")
    .order("anio", { ascending: false });

  if (error) {
    throw new Error(`Error al listar ciclos: ${error.message}`);
  }
  return data || [];
}

export async function listarPlanesPorCiclo(cicloId) {
  const { data, error } = await supabase
    .from("seguimiento_plan_ciclo")
    .select(`
      id,
      url_carpeta_ciclo_drive,
      estado_ciclo,
      notas_generales,
      planes_estudio (
        id,
        codigo_plan,
        nombre_carrera,
        tipo_intervencion,
        unidad_academica,
        activo
      )
    `)
    .eq("ciclo_id", cicloId);

  if (error) {
    throw new Error(`Error al listar planes del ciclo: ${error.message}`);
  }
  return data || [];
}
