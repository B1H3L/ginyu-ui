// Recorrido de ejemplo para ver el tablero sin una vista real.

use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::thread;
use std::time::Duration;

pub fn carpeta() -> PathBuf {
    let carpeta = std::env::temp_dir().join(format!("ginyu-equipo-demo-{}", std::process::id()));
    let _ = fs::remove_dir_all(&carpeta);
    let _ = fs::create_dir_all(&carpeta);
    carpeta
}

type Paso = (Option<(&'static str, &'static str)>, &'static str);

const PASOS: &[Paso] = &[
    (
        Some((
            "decisiones.md",
            "# Decisiones\n- Vista: modulo/atenciones.php\n- Destino: mismo archivo\n- Scroll: sin scroll\n- Conservar: nada\n",
        )),
        "gerente|trabajando|Preguntas respondidas, copia de la original hecha",
    ),
    (
        Some((
            "inventario.txt",
            "ids (12): btnAgregar, btnBuscar, grilla, ...\nLlamadas al servidor (3): atenciones/listar, atenciones/guardar, atenciones/eliminar\nEventos (4): #btnAgregar click, #btnBuscar click, ...\n",
        )),
        "script|listo|Inventario: 12 ids, 3 llamadas, 4 eventos",
    ),
    (
        None,
        "lector|trabajando|Leyendo atenciones.php y modal-atencion.php",
    ),
    (
        None,
        "lector|trabajando|Llenando la plantilla: estructura y eventos",
    ),
    (
        Some((
            "resumen.md",
            "# Resumen: atenciones\n## Estructura\n1. Filtros: estado (select), fecha (input), Buscar\n2. Barra: Agregar, Editar, Eliminar\n3. Grilla jqxGrid #grilla: 6 columnas\n## Comportamiento\n- #btnBuscar click → POST atenciones/listar {estado, fecha}\n",
        )),
        "lector|listo|Resumen listo: 3 bloques, 1 grilla, 1 modal",
    ),
    (
        None,
        "planificador|trabajando|Leyendo resumen, inventario y reglas",
    ),
    (
        Some((
            "plan.md",
            "# Plan: atenciones\n## Estructura\ngyu-pagina > gyu-cabecera (<h4>Atenciones</h4>) + gyu-cuerpo\n1. Filtros: select → gyu-select + gyuSeleccion\n2. Barra: Agregar, Editar, Eliminar al final (regla 20)\n3. Grilla: pantalla completa, ginyuEmptyState top 70\n## Scroll\n- Sin scroll: contenedor de la grilla flex: 1 1 0; min-height: 0\n## Preguntas\n- ninguna\n",
        )),
        "planificador|listo|Plan listo: 0 preguntas",
    ),
    (None, "gerente|duda|Esperando que apruebes el plan"),
    (None, "gerente|listo|Plan aprobado"),
    (
        None,
        "programador|trabajando|Escribiendo cabecera y filtros",
    ),
    (
        None,
        "programador|trabajando|Pasando la grilla a pantalla completa",
    ),
    (
        Some((
            "cambios.md",
            "## Archivos\n- modulo/atenciones.php: editado\n## Eliminado\n- .btn-primary, height: 34px (regla 16)\n",
        )),
        "programador|listo|Vista escrita",
    ),
    (
        Some(("script.txt", "0 errores, 1 avisos.\n")),
        "script|listo|0 errores, 1 aviso",
    ),
    (None, "revisor|trabajando|Revisando reglas 1 a 28"),
    (None, "qa|trabajando|Siguiendo eventos hasta el servidor"),
    (
        Some((
            "revision.md",
            "# Revisión\n| Regla | | Dónde y qué |\n|---|---|---|\n| 19 | ✘ | modal-atencion.php:22 — la grilla del modal no llama a ginyuEmptyState |\n| Scroll | ✘ | atenciones.php:8 — height: 600px en los filtros |\n",
        )),
        "revisor|listo|2 fallos",
    ),
    (
        Some((
            "qa.md",
            "# QA\n## Falta o cambió\n- nada\n## Prueba en el navegador\n1. Abrir la vista → la grilla llena la pantalla sin scroll\n",
        )),
        "qa|listo|0 faltas",
    ),
    (
        Some((
            "pendientes.md",
            "1. Regla 19: ginyuEmptyState en la grilla del modal\n2. Scroll: quitar height: 600px de los filtros\n",
        )),
        "gerente|trabajando|2 pendientes para el programador",
    ),
    (None, "programador|trabajando|Corrigiendo los 2 pendientes"),
    (None, "programador|listo|Pendientes resueltos"),
    (
        Some(("script.txt", "0 errores, 0 avisos.\n")),
        "script|listo|0 errores",
    ),
    (
        Some((
            "revision.md",
            "# Revisión\nTodas las reglas ✔ o no aplican.\n",
        )),
        "revisor|listo|0 fallos",
    ),
    (None, "qa|listo|0 faltas"),
    (None, "gerente|listo|Entregado: pasos de prueba en qa.md"),
];

/// Escribe los pasos de a uno, cada 2,5 segundos, en un hilo aparte.
pub fn simular(carpeta: &Path) {
    let carpeta = carpeta.to_path_buf();
    thread::spawn(move || {
        thread::sleep(Duration::from_millis(1500));
        for (archivo, linea) in PASOS {
            if let Some((nombre, texto)) = archivo {
                let _ = fs::write(carpeta.join(nombre), texto);
            }
            if let Ok(mut f) = fs::OpenOptions::new()
                .create(true)
                .append(true)
                .open(carpeta.join("bitacora.txt"))
            {
                let _ = writeln!(f, "{linea}");
            }
            thread::sleep(Duration::from_millis(2500));
        }
    });
}
