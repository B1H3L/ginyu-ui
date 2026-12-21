// Tablero del modo equipo de Ginyu: una oficina en pixel art que muestra qué hace cada agente.
// Uso:
//   ginyu-tablero <carpeta de trabajo> [--eventos]
//   ginyu-tablero --demo [--eventos]
// --eventos abre la ventana con el panel de eventos visible.
// Lee <carpeta>/bitacora.txt (líneas «rol|estado|texto») y los informes de la carpeta.

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod arte;
mod demo;
mod estado;

use std::path::PathBuf;
use std::sync::Arc;
use std::time::Duration;

use eframe::egui::{
    self, Align2, Color32, FontData, FontDefinitions, FontFamily, FontId, RichText, Sense, Stroke,
    Vec2,
};

use arte::{Tiempo, Vista, color_modelo};
use estado::{Estado, General, Oficina};

const FONDO_PANEL: Color32 = Color32::from_rgb(0x0f, 0x0d, 0x17);
const BARRA: Color32 = Color32::from_rgb(0x1d, 0x1a, 0x29);
const TENUE: Color32 = Color32::from_rgb(0xa9, 0xa3, 0xc4);
const BORDE: Color32 = Color32::from_rgb(0x2e, 0x2a, 0x40);
const AMARILLO: Color32 = Color32::from_rgb(0xff, 0xe9, 0xa8);

struct Informe {
    rol: Option<&'static str>,
    titulo: String,
    archivo: Option<&'static str>,
    texto: String,
}

struct App {
    oficina: Oficina,
    informe: Option<Informe>,
    titulo_puesto: bool,
    /// Panel de marcador, eventos e informes: se abre con el botón EVENTOS.
    panel: bool,
}

fn main() -> eframe::Result {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let con_panel = args.iter().any(|a| a == "--eventos");
    let (carpeta, titulo) = if args.iter().any(|a| a == "--demo") {
        let carpeta = demo::carpeta();
        demo::simular(&carpeta);
        (carpeta, "atenciones (demo)".to_string())
    } else if let Some(ruta) = args.iter().find(|a| !a.starts_with("--")) {
        let carpeta = PathBuf::from(ruta);
        if !carpeta.is_dir() {
            eprintln!("No existe la carpeta {ruta}");
            std::process::exit(2);
        }
        let titulo = carpeta
            .file_name()
            .map_or_else(|| ruta.clone(), |n| n.to_string_lossy().into_owned());
        (carpeta, titulo)
    } else {
        eprintln!("Uso:\n  ginyu-tablero <carpeta de trabajo>\n  ginyu-tablero --demo");
        std::process::exit(2);
    };

    let opciones = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default()
            .with_title(format!("Oficina Ginyu · {titulo}"))
            .with_inner_size([620.0, 380.0])
            .with_min_inner_size([360.0, 240.0]),
        ..Default::default()
    };
    eframe::run_native(
        "ginyu-tablero",
        opciones,
        Box::new(move |cc| {
            fuentes(&cc.egui_ctx);
            cc.egui_ctx.set_visuals(egui::Visuals::dark());
            Ok(Box::new(App {
                oficina: Oficina::new(carpeta, titulo),
                informe: None,
                titulo_puesto: false,
                panel: con_panel,
            }))
        }),
    )
}

/// VT323 (pixel, licencia OFL) primero; las fuentes de egui quedan de respaldo para ✔, ✘ y otros signos.
fn fuentes(ctx: &egui::Context) {
    let mut defs = FontDefinitions::default();
    defs.font_data.insert(
        "vt323".into(),
        Arc::new(FontData::from_static(include_bytes!(
            "../assets/VT323-Regular.ttf"
        ))),
    );
    for familia in [FontFamily::Proportional, FontFamily::Monospace] {
        defs.families
            .entry(familia)
            .or_default()
            .insert(0, "vt323".into());
    }
    ctx.set_fonts(defs);
}

impl eframe::App for App {
    fn ui(&mut self, ui: &mut egui::Ui, _frame: &mut eframe::Frame) {
        self.oficina.actualizar();
        let ctx = ui.ctx().clone();
        let t = ui.input(|i| i.time);

        // Más cuadros por segundo solo mientras alguien trabaja; si no, basta con ver cambios.
        let animado = self.oficina.roles.iter().any(|r| {
            matches!(
                r.estado,
                Estado::Trabajando | Estado::Duda | Estado::Esperando
            )
        });
        ctx.request_repaint_after(Duration::from_millis(if animado { 160 } else { 500 }));

        self.barra(ui);
        self.ultimo(ui);

        // El resto se reparte a mano: el panel, si está abierto, a la derecha; la oficina, en lo demás.
        // Cada parte se recorta a su rectángulo para que ninguna pise a la otra.
        let resto = ui.available_rect_before_wrap();
        let mut rect_oficina = resto;
        if self.panel {
            let ancho = 230.0_f32.min(resto.width() * 0.5);
            let rect_panel =
                egui::Rect::from_min_max(egui::pos2(resto.right() - ancho, resto.top()), resto.max);
            rect_oficina.max.x = rect_panel.left();
            let mut hijo = ui.new_child(
                egui::UiBuilder::new()
                    .max_rect(rect_panel)
                    .layout(egui::Layout::top_down(egui::Align::Min)),
            );
            hijo.set_clip_rect(rect_panel);
            hijo.painter().rect_filled(rect_panel, 0.0, FONDO_PANEL);
            self.lateral(&mut hijo);
        }
        let mut hijo = ui.new_child(egui::UiBuilder::new().max_rect(rect_oficina));
        hijo.set_clip_rect(rect_oficina);
        self.oficina_ui(&mut hijo, t);
        self.ventana_informe(&ctx);
    }
}

impl App {
    fn barra(&mut self, ui: &mut egui::Ui) {
        egui::Panel::top("barra")
            .exact_size(30.0)
            .resizable(false)
            .frame(
                egui::Frame::new()
                    .fill(BARRA)
                    .inner_margin(egui::Margin::symmetric(10, 3)),
            )
            .show(ui, |ui| {
                ui.horizontal_centered(|ui| {
                    ui.label(
                        RichText::new("OFICINA GINYU")
                            .size(19.0)
                            .color(Color32::WHITE)
                            .strong(),
                    );
                    ui.with_layout(egui::Layout::right_to_left(egui::Align::Center), |ui| {
                        let boton = RichText::new(if self.panel { "EVENTOS x" } else { "EVENTOS" })
                            .size(15.0);
                        if ui.selectable_label(self.panel, boton).clicked() {
                            self.panel = !self.panel;
                        }
                        ui.add_space(6.0);
                        let s = self.oficina.transcurrido();
                        ui.label(
                            RichText::new(format!("{:02}:{:02}", s / 60, s % 60))
                                .size(16.0)
                                .color(TENUE),
                        );
                        let (texto, color) = match self.oficina.general {
                            General::Entregado => ("Entregado", arte::OK),
                            General::Duda => ("Esperando tu respuesta", arte::DUDA),
                            General::Curso => ("En curso", arte::SESION),
                            General::Espera => ("Esperando", arte::SESION),
                        };
                        ui.label(RichText::new(texto).size(16.0).color(Color32::WHITE));
                        let (rect, _) = ui.allocate_exact_size(Vec2::splat(8.0), Sense::hover());
                        let encendido = self.oficina.general != General::Curso
                            || (ui.input(|i| i.time) % 0.9) < 0.45;
                        ui.painter()
                            .rect_filled(rect, 0.0, if encendido { color } else { BORDE });
                        // El nombre de la vista ocupa lo que sobra y se corta con «…»: nunca empuja la barra.
                        ui.with_layout(egui::Layout::left_to_right(egui::Align::Center), |ui| {
                            ui.add_space(8.0);
                            ui.add(
                                egui::Label::new(
                                    RichText::new(&self.oficina.titulo).size(16.0).color(TENUE),
                                )
                                .truncate(),
                            );
                        });
                    });
                });
            });
    }

    /// Franja de abajo, siempre visible: lo último que pasó.
    fn ultimo(&self, ui: &mut egui::Ui) {
        egui::Panel::bottom("ultimo")
            .exact_size(24.0)
            .resizable(false)
            .frame(
                egui::Frame::new()
                    .fill(FONDO_PANEL)
                    .inner_margin(egui::Margin::symmetric(10, 2)),
            )
            .show(ui, |ui| {
                ui.horizontal_centered(|ui| {
                    let of = &self.oficina;
                    let Some(e) = of.eventos.last() else {
                        ui.label(
                            RichText::new("> esperando movimiento_")
                                .size(16.0)
                                .color(TENUE),
                        );
                        return;
                    };
                    let rol = of.roles.iter().find(|r| r.id == e.rol);
                    let color = match e.estado {
                        Estado::Duda => arte::DUDA,
                        Estado::Error => arte::MAL,
                        _ => rol.map_or(arte::SESION, |r| color_modelo(r.modelo)),
                    };
                    let s = of.inicio.map_or(0, |i| e.visto.duration_since(i).as_secs());
                    ui.label(
                        RichText::new(format!("[{:02}:{:02}]", s / 60, s % 60))
                            .size(16.0)
                            .color(Color32::from_rgb(0x6f, 0x6a, 0x8a)),
                    );
                    ui.label(
                        RichText::new(format!(
                            "[{}]",
                            rol.map_or(e.rol.to_uppercase(), |r| r.nombre.to_uppercase())
                        ))
                        .size(16.0)
                        .color(color),
                    );
                    ui.add(
                        egui::Label::new(
                            RichText::new(&e.texto)
                                .size(16.0)
                                .color(Color32::from_rgb(0xec, 0xe9, 0xf5)),
                        )
                        .truncate(),
                    );
                });
            });
    }

    fn lateral(&mut self, ui: &mut egui::Ui) {
        let mut abrir: Option<&'static str> = None;
        {
            {
                // Nada puede ser más ancho que el panel: lo que sobra se parte en otra línea.
                ui.set_max_width(ui.max_rect().width());
                titulo_seccion(ui, "MARCADOR");
                let of = &self.oficina;
                let vueltas = of.entregas.saturating_sub(1).min(3);
                egui::Frame::new()
                    .inner_margin(egui::Margin::same(6))
                    .show(ui, |ui| {
                        egui::Grid::new("cifras")
                            .num_columns(2)
                            .spacing([6.0, 6.0])
                            .show(ui, |ui| {
                                cifra(
                                    ui,
                                    &format!("{vueltas}/3"),
                                    "vueltas",
                                    Color32::WHITE,
                                    Some(vueltas),
                                );
                                cifra_opcional(ui, of.cifras[0], "errores script", arte::MAL);
                                ui.end_row();
                                cifra_opcional(ui, of.cifras[1], "reglas sin cumplir", arte::DUDA);
                                cifra_opcional(ui, of.cifras[2], "faltas QA", arte::DUDA);
                                ui.end_row();
                            });
                    });

                titulo_seccion(ui, "EVENTOS");
                // Ancho útil del texto de eventos: el del panel menos sus márgenes.
                let ancho_texto = ui.max_rect().width() - 20.0;
                let alto_informes = 30.0 + 30.0 * (of.archivos.len() as f32 / 2.0).ceil();
                let alto_log = (ui.available_height() - alto_informes).max(80.0);
                egui::ScrollArea::vertical()
                    .max_height(alto_log)
                    .auto_shrink([false, false])
                    .show(ui, |ui| {
                        egui::Frame::new()
                            .inner_margin(egui::Margin::symmetric(8, 4))
                            .show(ui, |ui| {
                                if of.eventos.is_empty() {
                                    ui.label(
                                        RichText::new("> esperando movimiento_")
                                            .size(15.0)
                                            .color(TENUE),
                                    );
                                }
                                for e in of.eventos.iter().rev() {
                                    let rol = of.roles.iter().find(|r| r.id == e.rol);
                                    let nombre = rol
                                        .map_or(e.rol.to_uppercase(), |r| r.nombre.to_uppercase());
                                    let color = match e.estado {
                                        Estado::Duda => arte::DUDA,
                                        Estado::Error => arte::MAL,
                                        _ => rol.map_or(arte::SESION, |r| color_modelo(r.modelo)),
                                    };
                                    let s = of
                                        .inicio
                                        .map_or(0, |i| e.visto.duration_since(i).as_secs());
                                    let mut job = egui::text::LayoutJob::default();
                                    job.wrap.max_width = ancho_texto;
                                    let fuente = FontId::proportional(15.0);
                                    job.append(
                                        &format!("[{:02}:{:02}] ", s / 60, s % 60),
                                        0.0,
                                        egui::TextFormat::simple(
                                            fuente.clone(),
                                            Color32::from_rgb(0x6f, 0x6a, 0x8a),
                                        ),
                                    );
                                    job.append(
                                        &format!("[{nombre}] "),
                                        0.0,
                                        egui::TextFormat::simple(fuente.clone(), color),
                                    );
                                    job.append(
                                        &e.texto,
                                        0.0,
                                        egui::TextFormat::simple(
                                            fuente,
                                            Color32::from_rgb(0xec, 0xe9, 0xf5),
                                        ),
                                    );
                                    ui.add(egui::Label::new(job).wrap());
                                    ui.add_space(1.0);
                                }
                            });
                    });

                ui.add_space(4.0);
                ui.painter().line_segment(
                    [ui.cursor().left_top(), ui.cursor().right_top()],
                    Stroke::new(2.0, BORDE),
                );
                egui::Frame::new()
                    .inner_margin(egui::Margin::symmetric(8, 6))
                    .show(ui, |ui| {
                        ui.horizontal_wrapped(|ui| {
                            if of.archivos.is_empty() {
                                ui.label(
                                    RichText::new("Aún no hay informes.")
                                        .size(15.0)
                                        .color(TENUE),
                                );
                            }
                            for n in &of.archivos {
                                if ui.button(RichText::new(*n).size(15.0)).clicked() {
                                    abrir = Some(n);
                                }
                            }
                        });
                    });
            }
        }
        if let Some(n) = abrir {
            self.abrir_informe(None, n.to_string(), Some(n));
        }
    }

    fn oficina_ui(&mut self, ui: &mut egui::Ui, t: f64) {
        let area = ui.max_rect();
        let pared = 34.0;
        let painter = ui.painter_at(area);
        arte::fondo(&painter, area, pared, self.oficina.transcurrido());

        // La oficina se achica o se agranda para que todos los puestos quepan sin scroll.
        let sala = egui::Rect::from_min_max(area.min + Vec2::new(0.0, pared + 8.0), area.max);
        let zoom = (sala.width() / arte::ANCHO)
            .min(sala.height() / arte::ALTO)
            .clamp(0.3, 1.3);
        let origen = sala.center() - Vec2::new(arte::ANCHO, arte::ALTO) * zoom / 2.0;
        let vista = Vista { origen, zoom };
        let tiempo = Tiempo { t };

        let mut clic: Option<(&'static str, &'static str)> = None;
        for (n, rol) in self.oficina.roles.iter().enumerate() {
            let rect = arte::rect_puesto(&vista, n);
            let resp = ui.interact(rect, ui.scope_id().with(("puesto", n)), Sense::click());
            if resp.hovered() {
                ui.ctx().set_cursor_icon(egui::CursorIcon::PointingHand);
            }
            arte::dibujar_puesto(&painter, &vista, n, rol, &tiempo, resp.hovered());
            if resp.clicked() {
                clic = Some((rol.id, rol.nombre));
            }
        }
        if let Some((id, nombre)) = clic {
            let primero = self.oficina.informes_de(id).first().copied();
            self.abrir_informe(Some(id), nombre.to_uppercase(), primero);
        }
        if !self.titulo_puesto {
            ui.ctx()
                .send_viewport_cmd(egui::ViewportCommand::Title(format!(
                    "Oficina Ginyu · {}",
                    self.oficina.titulo
                )));
            self.titulo_puesto = true;
        }
    }

    fn abrir_informe(
        &mut self,
        rol: Option<&'static str>,
        titulo: String,
        archivo: Option<&'static str>,
    ) {
        let texto = archivo
            .map(|a| self.oficina.leer_archivo(a))
            .unwrap_or_default();
        self.informe = Some(Informe {
            rol,
            titulo,
            archivo,
            texto,
        });
    }

    fn ventana_informe(&mut self, ctx: &egui::Context) {
        let Some(informe) = self.informe.as_mut() else {
            return;
        };
        // El informe se relee para ver los cambios mientras está abierto.
        if let Some(a) = informe.archivo {
            informe.texto = self.oficina.leer_archivo(a);
        }
        let pestanas = match informe.rol {
            Some(rol) => self.oficina.informes_de(rol),
            None => informe.archivo.into_iter().collect(),
        };
        let mut abierto = true;
        egui::Window::new(RichText::new(&informe.titulo).size(22.0).color(AMARILLO))
            .id(egui::Id::unique("informe"))
            .open(&mut abierto)
            .collapsible(false)
            .default_size([520.0, 340.0])
            .anchor(Align2::CENTER_CENTER, Vec2::ZERO)
            .show(ctx, |ui| {
                ui.horizontal_wrapped(|ui| {
                    for n in &pestanas {
                        if ui
                            .selectable_label(
                                informe.archivo == Some(*n),
                                RichText::new(*n).size(18.0),
                            )
                            .clicked()
                        {
                            informe.archivo = Some(n);
                            informe.texto = self.oficina.leer_archivo(n);
                        }
                    }
                });
                ui.separator();
                egui::ScrollArea::vertical()
                    .auto_shrink([false, false])
                    .show(ui, |ui| {
                        if pestanas.is_empty() {
                            ui.label(
                                RichText::new("Todavía no dejó ningún informe.")
                                    .size(18.0)
                                    .color(TENUE),
                            );
                        } else {
                            markdown(ui, &informe.texto);
                        }
                    });
            });
        if !abierto || ctx.input(|i| i.key_pressed(egui::Key::Escape)) {
            self.informe = None;
        }
    }
}

fn titulo_seccion(ui: &mut egui::Ui, texto: &str) {
    egui::Frame::new()
        .fill(BARRA)
        .inner_margin(egui::Margin::symmetric(10, 3))
        .show(ui, |ui| {
            ui.set_width(ui.available_width());
            ui.label(RichText::new(texto).size(16.0).color(AMARILLO));
        });
}

fn cifra(ui: &mut egui::Ui, num: &str, texto: &str, color: Color32, barras: Option<usize>) {
    egui::Frame::new()
        .fill(Color32::from_rgb(0x1a, 0x17, 0x26))
        .stroke(Stroke::new(2.0, BORDE))
        .inner_margin(egui::Margin::symmetric(6, 3))
        .show(ui, |ui| {
            ui.set_width(84.0);
            ui.vertical(|ui| {
                ui.label(RichText::new(num).size(24.0).color(color));
                ui.label(RichText::new(texto).size(14.0).color(TENUE));
                if let Some(llenas) = barras {
                    let (rect, _) = ui.allocate_exact_size(Vec2::new(84.0, 5.0), Sense::hover());
                    let ancho = (rect.width() - 6.0) / 3.0;
                    for i in 0..3 {
                        let r = egui::Rect::from_min_size(
                            rect.min + Vec2::new(i as f32 * (ancho + 3.0), 0.0),
                            Vec2::new(ancho, 5.0),
                        );
                        ui.painter().rect_filled(
                            r,
                            0.0,
                            if i < llenas {
                                color_modelo("Opus")
                            } else {
                                BORDE
                            },
                        );
                    }
                }
            });
        });
}

fn cifra_opcional(ui: &mut egui::Ui, valor: Option<usize>, texto: &str, malo: Color32) {
    match valor {
        None => cifra(ui, "-", texto, Color32::WHITE, None),
        Some(0) => cifra(ui, "0", texto, arte::OK, None),
        Some(n) => cifra(ui, &n.to_string(), texto, malo, None),
    }
}

/// Markdown básico: títulos, listas, tablas y bloques de código.
fn markdown(ui: &mut egui::Ui, texto: &str) {
    let normal = Color32::from_rgb(0xec, 0xe9, 0xf5);
    let mut codigo = false;
    for linea in texto.lines() {
        let l = linea.trim_end();
        if l.starts_with("```") {
            codigo = !codigo;
            continue;
        }
        if codigo {
            ui.label(RichText::new(l).monospace().size(17.0).color(TENUE));
        } else if let Some(t) = l.strip_prefix("# ") {
            ui.label(RichText::new(t).size(28.0).color(Color32::WHITE));
        } else if l.starts_with("##") {
            ui.add_space(6.0);
            ui.label(
                RichText::new(l.trim_start_matches('#').trim().to_uppercase())
                    .size(20.0)
                    .color(color_modelo("Opus")),
            );
        } else if l.trim_start().starts_with('|') {
            if l.chars().all(|c| matches!(c, '|' | '-' | ':' | ' ')) {
                continue;
            }
            let celdas: Vec<&str> = l
                .trim()
                .trim_matches('|')
                .split('|')
                .map(str::trim)
                .collect();
            let mut job = egui::text::LayoutJob::default();
            job.wrap.max_width = ui.available_width();
            for (i, celda) in celdas.iter().enumerate() {
                let color = if celda.contains('✘') {
                    arte::MAL
                } else if celda.contains('✔') {
                    arte::OK
                } else {
                    normal
                };
                if i > 0 {
                    job.append(
                        "  │  ",
                        0.0,
                        egui::TextFormat::simple(FontId::proportional(18.0), BORDE),
                    );
                }
                job.append(
                    celda,
                    0.0,
                    egui::TextFormat::simple(FontId::proportional(18.0), color),
                );
            }
            ui.label(job);
        } else if let Some(t) = l.trim_start().strip_prefix("- ") {
            ui.label(RichText::new(format!("•  {t}")).size(18.0).color(normal));
        } else if l.trim().is_empty() {
            ui.add_space(4.0);
        } else {
            ui.label(RichText::new(l).size(18.0).color(normal));
        }
    }
}
