import { supabase } from "./supabaseClient.js";

export async function obtenerPerfilYRoles(userId) {
  const { data, error } = await supabase
    .from("perfiles_roles")
    .select(`
      id,
      correo_institucional,
      nombre_completo,
      activo,
      roles (
        codigo,
        nombre,
        activo
      )
    `)
    .eq("user_id", userId)
    .eq("activo", true);

  if (error) {
    throw new Error(`Error al consultar roles: ${error.message}`);
  }

  const rolesActivos = (data || [])
    .filter(item => item.roles && item.roles.activo)
    .map(item => ({
      codigo: item.roles.codigo,
      nombre: item.roles.nombre
    }));

  const codigos = new Set(rolesActivos.map(r => r.codigo));

  return {
    perfil: data?.[0] || null,
    roles: rolesActivos,
    esDisenador: codigos.has("disenador_sistema"),
    esAdminInfo: codigos.has("admin_informacion"),
    esEstandar: codigos.has("usuario_estandar"),
    esSoloLectura: codigos.has("consulta_lectura") && !codigos.has("disenador_sistema") && !codigos.has("admin_informacion") && !codigos.has("usuario_estandar"),
    puedeEditar: codigos.has("disenador_sistema") || codigos.has("admin_informacion") || codigos.has("usuario_estandar"),
    puedeConsolidar: codigos.has("disenador_sistema") || codigos.has("admin_informacion")
  };
}
