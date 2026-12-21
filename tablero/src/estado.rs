// Lee la carpeta de trabajo del modo equipo: la bitácora y los informes.

use std::fs;
use std::path::PathBuf;
use std::time::Instant;

/// Informes que el tablero muestra, en el orden del trabajo.
pub const ARCHIVOS: [&str; 9] = [
    "decisiones.md",
    "inventario.txt",
    "resumen.md",
    "plan.md",
    "cambios.md",
    "script.txt",
    "revision.md",
    "qa.md",
    "pendientes.md",
];

/// Roles del equipo: id, nombre visible y modelo.
const ROLES: [(&str, &str, &str); 7] = [
    ("gerente", "Gerente", "sesión"),
    ("lector", "Lector", "Haiku"),
    ("planificador", "Planificador", "Opus"),
    ("programador", "Programador", "Sonnet"),
    ("script", "Script", "robot"),
    ("revisor", "Revisor", "Haiku"),
    ("qa", "QA", "Haiku"),
];

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Estado {
    Esperando,
    Trabajando,
    Listo,
    Duda,
    Error,
}

impl Estado {
    fn desde(texto: &str) -> Self {
        match texto.trim() {
            "trabajando" => Estado::Trabajando,
            "listo" => Estado::Listo,
            "duda" => Estado::Duda,
            "error" => Estado::Error,
            _ => Estado::Esperando,
        }
    }

    pub fn rotulo(self) -> &'static str {
        match self {
            Estado::Esperando => "zzz",
            Estado::Trabajando => "trabajando",
            Estado::Listo => "listo",
            Estado::Duda => "duda",
            Estado::Error => "error",
        }
    }
}

#[derive(Clone, Copy, PartialEq, Eq)]
pub enum General {
    Espera,
    Curso,
    Duda,
    Entregado,
}

pub struct Evento {
    pub visto: Instant,
    pub rol: String,
    pub estado: Estado,
    pub texto: String,
}

pub struct Rol {
    pub id: &'static str,
    pub nombre: &'static str,
    pub modelo: &'static str,
    pub estado: Estado,
    pub texto: String,
    pub veces: usize,
}

pub struct Oficina {
    pub carpeta: PathBuf,
    pub titulo: String,
    pub eventos: Vec<Evento>,
    pub roles: Vec<Rol>,
    pub archivos: Vec<&'static str>,
    /// Veces que el programador terminó: la primera entrega más las correcciones.
    pub entregas: usize,
    /// Errores del script, reglas sin cumplir y faltas de QA (None si aún no hay informe).
    pub cifras: [Option<usize>; 3],
    pub inicio: Option<Instant>,
    pub fin: Option<Instant>,
    pub general: General,
    ultima: Option<Instant>,
}

impl Oficina {
    pub fn new(carpeta: PathBuf, titulo: String) -> Self {
        let mut oficina = Oficina {
            carpeta,
            titulo,
            eventos: Vec::new(),
            roles: Vec::new(),
            archivos: Vec::new(),
            entregas: 0,
            cifras: [None; 3],
            inicio: None,
            fin: None,
            general: General::Espera,
            ultima: None,
        };
        oficina.leer();
        oficina
    }

    /// Relee la carpeta, como máximo dos veces por segundo.
    pub fn actualizar(&mut self) {
        if self.ultima.is_none_or(|u| u.elapsed().as_millis() >= 500) {
            self.leer();
        }
    }

    pub fn leer_archivo(&self, nombre: &str) -> String {
        fs::read_to_string(self.carpeta.join(nombre)).unwrap_or_default()
    }

    /// Informes de un rol que ya existen.
    pub fn informes_de(&self, rol: &str) -> Vec<&'static str> {
        let propios: &[&str] = match rol {
            "gerente" => &["decisiones.md", "pendientes.md"],
            "lector" => &["resumen.md", "inventario.txt"],
            "planificador" => &["plan.md"],
            "programador" => &["cambios.md"],
            "script" => &["script.txt", "inventario.txt"],
            "revisor" => &["revision.md"],
            "qa" => &["qa.md"],
            _ => &["qa.md", "decisiones.md"],
        };
        propios
            .iter()
            .filter_map(|n| self.archivos.iter().find(|a| *a == n).copied())
            .collect()
    }

    fn leer(&mut self) {
        self.ultima = Some(Instant::now());
        let ahora = Instant::now();

        // Bitácora: solo se agregan las líneas nuevas, con la hora en que aparecieron.
        let bitacora = self.leer_archivo("bitacora.txt");
        let lineas: Vec<&str> = bitacora.lines().filter(|l| l.contains('|')).collect();
        if lineas.len() < self.eventos.len() {
            self.eventos.clear();
        }
        for linea in lineas.iter().skip(self.eventos.len()) {
            let mut partes = linea.splitn(3, '|');
            let rol = partes.next().unwrap_or("").trim().to_string();
            let estado = Estado::desde(partes.next().unwrap_or(""));
            let texto = partes.next().unwrap_or("").trim().to_string();
            self.eventos.push(Evento {
                visto: ahora,
                rol,
                estado,
                texto,
            });
            self.inicio.get_or_insert(ahora);
        }

        let mut roles: Vec<Rol> = ROLES
            .iter()
            .map(|&(id, nombre, modelo)| {
                let suyos: Vec<&Evento> = self.eventos.iter().filter(|e| e.rol == id).collect();
                let ultimo = suyos.last();
                Rol {
                    id,
                    nombre,
                    modelo,
                    estado: ultimo.map_or(Estado::Esperando, |e| e.estado),
                    texto: ultimo.map_or(String::new(), |e| e.texto.clone()),
                    veces: suyos
                        .iter()
                        .filter(|e| e.estado == Estado::Trabajando)
                        .count(),
                }
            })
            .collect();

        let gerente_duda = roles[0].estado == Estado::Duda;
        let entregado = self.eventos.last().is_some_and(|e| {
            e.rol == "gerente"
                && e.estado == Estado::Listo
                && e.texto.to_lowercase().starts_with("entreg")
        });
        let texto_gerente = roles[0].texto.clone();
        roles.push(Rol {
            id: "usuario",
            nombre: "Tú",
            modelo: "tú",
            estado: if gerente_duda {
                Estado::Duda
            } else if entregado {
                Estado::Listo
            } else {
                Estado::Esperando
            },
            texto: if gerente_duda {
                format!("¡Te necesitan! {texto_gerente}")
            } else if entregado {
                "Tu turno: prueba la vista".to_string()
            } else {
                String::new()
            },
            veces: 0,
        });

        let hay_trabajo = roles.iter().any(|r| r.estado == Estado::Trabajando);
        self.general = if entregado {
            General::Entregado
        } else if gerente_duda {
            General::Duda
        } else if hay_trabajo {
            General::Curso
        } else {
            General::Espera
        };
        if entregado {
            self.fin.get_or_insert(ahora);
        } else {
            self.fin = None;
        }

        self.entregas = self
            .eventos
            .iter()
            .filter(|e| e.rol == "programador" && e.estado == Estado::Listo)
            .count();
        self.roles = roles;
        self.archivos = ARCHIVOS
            .iter()
            .copied()
            .filter(|n| self.carpeta.join(n).exists())
            .collect();

        let contar = |nombre: &str, cuenta: &dyn Fn(&str) -> usize| -> Option<usize> {
            fs::read_to_string(self.carpeta.join(nombre))
                .ok()
                .map(|t| cuenta(&t))
        };
        self.cifras = [
            contar("script.txt", &|t| {
                t.lines().filter(|l| l.starts_with("ERROR")).count()
            }),
            contar("revision.md", &|t| t.matches('✘').count()),
            contar("qa.md", &|t| {
                t.lines()
                    .filter(|l| l.trim_start().starts_with("- FALTA"))
                    .count()
            }),
        ];
    }

    /// Tiempo desde el primer evento hasta ahora o hasta la entrega.
    pub fn transcurrido(&self) -> u64 {
        match self.inicio {
            Some(inicio) => self
                .fin
                .unwrap_or_else(Instant::now)
                .duration_since(inicio)
                .as_secs(),
            None => 0,
        }
    }
}
