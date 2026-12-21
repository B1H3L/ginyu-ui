// Dibujo en pixel art de la oficina. Cada «píxel» del arte mide 3 unidades del mundo,
// y el mundo se escala para que todos los puestos quepan en la ventana.

use eframe::egui::{self, Align2, Color32, FontId, Painter, Pos2, Rect, Stroke, StrokeKind, Vec2};

use crate::estado::{Estado, Rol};

pub const OSCURO: Color32 = Color32::from_rgb(0x1b, 0x1a, 0x22);
pub const OK: Color32 = Color32::from_rgb(0x4a, 0xde, 0x80);
pub const DUDA: Color32 = Color32::from_rgb(0xff, 0xd2, 0x3f);
pub const MAL: Color32 = Color32::from_rgb(0xff, 0x6b, 0x6b);
pub const SESION: Color32 = Color32::from_rgb(0x5a, 0xa9, 0xff);

pub fn color_modelo(modelo: &str) -> Color32 {
    match modelo {
        "Opus" => Color32::from_rgb(0xb1, 0x8c, 0xff),
        "Sonnet" => Color32::from_rgb(0xff, 0x94, 0x47),
        "Haiku" => Color32::from_rgb(0x35, 0xd6, 0xc0),
        "robot" => Color32::from_rgb(0x9a, 0xa7, 0xbd),
        "tú" => Color32::from_rgb(0xff, 0x6f, 0xb5),
        _ => SESION,
    }
}

fn hex(v: u32) -> Color32 {
    Color32::from_rgb((v >> 16) as u8, (v >> 8) as u8, v as u8)
}

fn oscurecer(c: Color32, f: f32) -> Color32 {
    Color32::from_rgb(
        (c.r() as f32 * f) as u8,
        (c.g() as f32 * f) as u8,
        (c.b() as f32 * f) as u8,
    )
}

/// Gris y más oscuro: el personaje que espera.
fn apagar(c: Color32) -> Color32 {
    let gris = (c.r() as f32 * 0.3 + c.g() as f32 * 0.59 + c.b() as f32 * 0.11) as u8;
    let mezcla = |v: u8| ((v as f32 * 0.35 + gris as f32 * 0.65) * 0.75) as u8;
    Color32::from_rgba_unmultiplied(mezcla(c.r()), mezcla(c.g()), mezcla(c.b()), c.a())
}

/// Del mundo (946 x 498 unidades) a la pantalla.
#[derive(Clone, Copy)]
pub struct Vista {
    pub origen: Pos2,
    pub zoom: f32,
}

impl Vista {
    pub fn p(&self, x: f32, y: f32) -> Pos2 {
        self.origen + Vec2::new(x, y) * self.zoom
    }

    pub fn r(&self, x: f32, y: f32, w: f32, h: f32) -> Rect {
        let a = self.p(x, y);
        let b = self.p(x + w, y + h);
        // Bordes en píxeles enteros para que no queden costuras entre rectángulos.
        Rect::from_min_max(
            Pos2::new(a.x.round(), a.y.round()),
            Pos2::new(b.x.round(), b.y.round()),
        )
    }

    pub fn fuente(&self, tam: f32) -> FontId {
        FontId::proportional(tam * self.zoom)
    }
}

pub const ANCHO: f32 = 946.0;
pub const ALTO: f32 = 498.0;
const PUESTO_W: f32 = 210.0;
const PUESTO_H: f32 = 224.0;

/// Esquina superior izquierda del puesto n (4 columnas, 2 filas).
pub fn puesto(n: usize) -> (f32, f32) {
    let (col, fila) = ((n % 4) as f32, (n / 4) as f32);
    (
        20.0 + col * (PUESTO_W + 22.0),
        14.0 + fila * (PUESTO_H + 18.0),
    )
}

pub fn rect_puesto(v: &Vista, n: usize) -> Rect {
    let (x, y) = puesto(n);
    v.r(x, y, PUESTO_W, PUESTO_H)
}

/// Lápiz de pixel art: dibuja rectángulos en píxeles del arte (3 unidades cada uno).
struct Lapiz<'a> {
    painter: &'a Painter,
    v: Vista,
    base: (f32, f32),
    filtro: fn(Color32) -> Color32,
}

impl Lapiz<'_> {
    fn px(&self, x: f32, y: f32, w: f32, h: f32, c: Color32) {
        let r = self.v.r(
            self.base.0 + x * 3.0,
            self.base.1 + y * 3.0,
            w * 3.0,
            h * 3.0,
        );
        self.painter.rect_filled(r, 0.0, (self.filtro)(c));
    }
}

fn igual(c: Color32) -> Color32 {
    c
}

pub struct Tiempo {
    pub t: f64,
}

impl Tiempo {
    fn paso(&self, periodo: f64, pasos: f64) -> f64 {
        ((self.t % periodo) / periodo * pasos).floor()
    }
}

/// Un puesto completo: alfombra, globo, personaje, escritorio y placa.
pub fn dibujar_puesto(
    painter: &Painter,
    v: &Vista,
    n: usize,
    rol: &Rol,
    tiempo: &Tiempo,
    encima: bool,
) {
    let (ox, oy) = puesto(n);
    let c = color_modelo(rol.modelo);
    let escena = (ox + 9.0, oy + 58.0);

    if rol.id == "gerente" {
        let r = v.r(ox - 8.0, oy + 60.0, PUESTO_W + 16.0, PUESTO_H - 92.0);
        painter.rect_filled(r, 0.0, Color32::from_rgba_unmultiplied(90, 169, 255, 20));
        painter.rect_stroke(
            r,
            0.0,
            Stroke::new(
                3.0 * v.zoom,
                Color32::from_rgba_unmultiplied(90, 169, 255, 64),
            ),
            StrokeKind::Inside,
        );
    }
    if encima {
        let r = v.r(ox - 4.0, oy + 54.0, PUESTO_W + 8.0, PUESTO_H - 50.0);
        painter.rect_stroke(
            r,
            0.0,
            Stroke::new(2.0 * v.zoom, oscurecer(c, 0.8)),
            StrokeKind::Inside,
        );
    }

    // Personaje: el arte va de y = -3 a 24; su origen queda en escena + (36, 17).
    let trabajando = rol.estado == Estado::Trabajando;
    let salto = if trabajando && tiempo.paso(0.5, 2.0) == 1.0 {
        -2.0
    } else {
        0.0
    };
    let filtro: fn(Color32) -> Color32 = if rol.estado == Estado::Esperando {
        apagar
    } else {
        igual
    };
    let lapiz = Lapiz {
        painter,
        v: *v,
        base: (escena.0 + 36.0, escena.1 + 17.0 + salto),
        filtro,
    };
    let parpadeo = ((tiempo.t + n as f64 * 1.3) % 4.2) > 4.0;
    personaje(&lapiz, rol.id, c, parpadeo);

    // Escritorio: origen en escena + (0, 16).
    let lapiz = Lapiz {
        painter,
        v: *v,
        base: (escena.0, escena.1 + 16.0),
        filtro: igual,
    };
    if rol.id == "usuario" {
        puerta(&lapiz);
    } else {
        escritorio(&lapiz, rol.id, rol.estado, c, tiempo);
    }

    // Lo que flota sobre la cabeza.
    match rol.estado {
        Estado::Esperando => {
            let fase = (tiempo.paso(2.4, 6.0)) / 6.0;
            let alfa = if fase < 0.3 {
                fase / 0.3
            } else {
                1.0 - (fase - 0.3) / 0.7
            };
            let color = Color32::from_rgba_unmultiplied(141, 136, 168, (alfa * 255.0) as u8);
            painter.text(
                v.p(
                    escena.0 + 96.0 + fase as f32 * 14.0,
                    escena.1 + 2.0 - fase as f32 * 18.0,
                ),
                Align2::LEFT_TOP,
                "z z",
                v.fuente(16.0),
                color,
            );
        }
        Estado::Duda => {
            let rebote = if tiempo.paso(0.7, 2.0) == 1.0 {
                -5.0
            } else {
                0.0
            };
            painter.text(
                v.p(escena.0 + 98.0, escena.1 - 6.0 + rebote),
                Align2::LEFT_TOP,
                "?",
                v.fuente(30.0),
                DUDA,
            );
        }
        _ => {}
    }

    globo(painter, v, ox, oy, &rol.texto, rol.estado == Estado::Duda);
    placa(painter, v, ox, oy, rol, c);
}

fn personaje(l: &Lapiz, id: &str, c: Color32, parpadeo: bool) {
    let o = oscurecer(c, 0.72);
    let negro = OSCURO;
    if id == "script" {
        l.px(11.0, 1.0, 2.0, 3.0, hex(0x5b6476));
        l.px(10.0, 0.0, 4.0, 2.0, MAL);
        l.px(4.0, 4.0, 16.0, 15.0, c);
        l.px(4.0, 16.0, 16.0, 3.0, o);
        l.px(6.0, 7.0, 12.0, 7.0, negro);
        let ojo = hex(0x7dffb2);
        if parpadeo {
            l.px(8.0, 10.0, 3.0, 1.0, ojo);
            l.px(13.0, 10.0, 3.0, 1.0, ojo);
        } else {
            l.px(8.0, 9.0, 3.0, 3.0, ojo);
            l.px(13.0, 9.0, 3.0, 3.0, ojo);
        }
        return;
    }

    l.px(6.0, 2.0, 12.0, 2.0, c);
    l.px(4.0, 4.0, 16.0, 14.0, c);
    l.px(4.0, 15.0, 16.0, 3.0, o);
    l.px(5.0, 18.0, 14.0, 2.0, o);
    l.px(
        6.0,
        4.0,
        3.0,
        2.0,
        Color32::from_rgba_unmultiplied(255, 255, 255, 90),
    );
    if parpadeo {
        l.px(7.0, 11.0, 4.0, 1.0, negro);
        l.px(13.0, 11.0, 4.0, 1.0, negro);
    } else {
        l.px(7.0, 8.0, 4.0, 5.0, Color32::WHITE);
        l.px(13.0, 8.0, 4.0, 5.0, Color32::WHITE);
        l.px(9.0, 10.0, 2.0, 3.0, negro);
        l.px(15.0, 10.0, 2.0, 3.0, negro);
    }

    if id != "usuario" {
        // Audífonos con micrófono.
        for (x, y, w, h) in [
            (5.0, 0.0, 14.0, 2.0),
            (3.0, 1.0, 2.0, 2.0),
            (19.0, 1.0, 2.0, 2.0),
            (2.0, 8.0, 3.0, 6.0),
            (19.0, 8.0, 3.0, 6.0),
            (2.0, 3.0, 2.0, 5.0),
            (20.0, 3.0, 2.0, 5.0),
            (17.0, 14.0, 3.0, 1.0),
        ] {
            l.px(x, y, w, h, negro);
        }
        l.px(15.0, 14.0, 2.0, 2.0, hex(0x3a3f4d));
    }
    match id {
        "lector" | "revisor" => {
            for (x, y, w, h) in [
                (6.0, 7.0, 6.0, 1.0),
                (12.0, 7.0, 6.0, 1.0),
                (6.0, 13.0, 6.0, 1.0),
                (12.0, 13.0, 6.0, 1.0),
                (11.0, 9.0, 2.0, 1.0),
            ] {
                l.px(x, y, w, h, negro);
            }
        }
        "gerente" => {
            l.px(11.0, 15.0, 2.0, 1.0, hex(0xc81e4a));
            l.px(10.0, 16.0, 4.0, 4.0, hex(0xe11d48));
        }
        "planificador" => {
            l.px(7.0, -1.0, 10.0, 2.0, DUDA);
            l.px(9.0, -3.0, 2.0, 2.0, DUDA);
            l.px(13.0, -3.0, 2.0, 2.0, DUDA);
        }
        "qa" => l.px(3.0, 17.0, 5.0, 1.0, negro),
        _ => {}
    }
}

fn escritorio(l: &Lapiz, id: &str, estado: Estado, c: Color32, tiempo: &Tiempo) {
    match id {
        "gerente" => {
            l.px(2.0, 6.0, 6.0, 8.0, hex(0x2f8f4e));
            l.px(0.0, 9.0, 4.0, 4.0, hex(0x3fae63));
            l.px(6.0, 4.0, 4.0, 5.0, hex(0x3fae63));
            l.px(3.0, 13.0, 5.0, 4.0, hex(0xa0522d));
        }
        "lector" => {
            l.px(3.0, 14.0, 9.0, 3.0, hex(0xe9e4d4));
            l.px(4.0, 13.0, 9.0, 1.0, hex(0xc9c2ad));
            l.px(7.0, 14.0, 1.0, 3.0, hex(0x9b8f72));
        }
        "planificador" => {
            l.px(2.0, 15.0, 11.0, 2.0, hex(0xf6efc9));
            l.px(3.0, 15.0, 3.0, 1.0, hex(0xe85d75));
            l.px(8.0, 16.0, 3.0, 1.0, SESION);
        }
        "script" => {
            l.px(2.0, 5.0, 9.0, 12.0, hex(0x2c3140));
            let luz = tiempo.paso(1.2, 3.0) as i32;
            for (i, col) in [OK, SESION, DUDA].into_iter().enumerate() {
                let col = if estado == Estado::Trabajando && i as i32 == luz {
                    Color32::WHITE
                } else {
                    col
                };
                l.px(3.0, 7.0 + i as f32 * 3.0, 7.0, 1.0, col);
            }
        }
        _ => {
            l.px(4.0, 14.0, 4.0, 3.0, hex(0xf1efe8));
            l.px(8.0, 15.0, 1.0, 1.0, hex(0xf1efe8));
            l.px(5.0, 14.0, 2.0, 1.0, hex(0x6b4a2b));
        }
    }

    // Monitor: brilla al trabajar, muestra código, un visto o una pregunta.
    if estado == Estado::Trabajando {
        let brillo = Color32::from_rgba_unmultiplied(c.r(), c.g(), c.b(), 50);
        l.px(38.0, -2.0, 24.0, 18.0, brillo);
    }
    l.px(40.0, 0.0, 20.0, 14.0, hex(0x232633));
    let pantalla = match estado {
        Estado::Trabajando | Estado::Duda => hex(0x0d1f1c),
        Estado::Listo => hex(0x0f2417),
        _ => hex(0x151821),
    };
    l.px(42.0, 2.0, 16.0, 10.0, pantalla);
    match estado {
        Estado::Trabajando => {
            let lineas = (tiempo.paso(1.6, 8.0) as usize + 1).min(4);
            for (x, y, w) in [
                (43.0, 3.0, 7.0),
                (45.0, 5.0, 10.0),
                (45.0, 7.0, 6.0),
                (43.0, 9.0, 9.0),
            ]
            .into_iter()
            .take(lineas)
            {
                l.px(x, y, w, 1.0, c);
            }
        }
        Estado::Listo => {
            for (x, y) in [(46.0, 7.0), (48.0, 8.0), (50.0, 6.0), (52.0, 4.0)] {
                l.px(x, y, 2.0, 2.0, OK);
            }
        }
        Estado::Duda => {
            for (x, y, w, h) in [
                (48.0, 3.0, 4.0, 1.0),
                (51.0, 4.0, 1.0, 2.0),
                (49.0, 6.0, 2.0, 1.0),
                (49.0, 7.0, 1.0, 1.0),
                (49.0, 9.0, 1.0, 1.0),
            ] {
                l.px(x, y, w, h, DUDA);
            }
        }
        _ => {}
    }
    l.px(48.0, 14.0, 4.0, 3.0, hex(0x232633));
    l.px(45.0, 16.0, 10.0, 1.0, hex(0x232633));

    // Teclado y mesa.
    l.px(16.0, 17.0, 16.0, 2.0, hex(0x3a3f4d));
    l.px(17.0, 17.0, 14.0, 1.0, hex(0x555c6e));
    l.px(0.0, 19.0, 64.0, 4.0, hex(0xb0743f));
    l.px(0.0, 19.0, 64.0, 1.0, hex(0xc98b51));
    l.px(0.0, 23.0, 64.0, 2.0, hex(0x7f4f28));
    l.px(2.0, 25.0, 60.0, 7.0, hex(0x8f5b30));
    l.px(4.0, 26.0, 56.0, 5.0, hex(0x9e6737));
    l.px(28.0, 28.0, 8.0, 1.0, hex(0x6e4421));
    l.px(3.0, 32.0, 3.0, 2.0, hex(0x5e3a1c));
    l.px(58.0, 32.0, 3.0, 2.0, hex(0x5e3a1c));
}

fn puerta(l: &Lapiz) {
    l.px(40.0, 0.0, 20.0, 34.0, hex(0x5a3a22));
    l.px(42.0, 2.0, 16.0, 30.0, hex(0x7a5032));
    l.px(44.0, 4.0, 12.0, 11.0, hex(0x8d5e3b));
    l.px(44.0, 18.0, 12.0, 11.0, hex(0x8d5e3b));
    l.px(54.0, 17.0, 2.0, 2.0, DUDA);
    l.px(2.0, 30.0, 34.0, 4.0, hex(0x7c2d4f));
    l.px(4.0, 31.0, 30.0, 2.0, hex(0xa83c6a));
}

fn globo(painter: &Painter, v: &Vista, ox: f32, oy: f32, texto: &str, duda: bool) {
    if texto.is_empty() {
        return;
    }
    let fondo = if duda { hex(0xfff3b8) } else { hex(0xfbfaf5) };
    let caja = v.r(ox + 5.0, oy, 200.0, 44.0);
    let sombra = caja.translate(Vec2::splat(3.0 * v.zoom));
    painter.rect_filled(sombra, 0.0, Color32::from_black_alpha(90));
    // Cola del globo, hacia el personaje.
    let cola = [
        v.p(ox + 62.0, oy + 42.0),
        v.p(ox + 78.0, oy + 42.0),
        v.p(ox + 62.0, oy + 54.0),
    ];
    painter.add(egui::Shape::convex_polygon(
        cola.to_vec(),
        fondo,
        Stroke::new(3.0 * v.zoom, OSCURO),
    ));
    painter.rect_filled(caja, 0.0, fondo);
    painter.rect_stroke(
        caja,
        0.0,
        Stroke::new(3.0 * v.zoom, OSCURO),
        StrokeKind::Inside,
    );
    painter.rect_filled(v.r(ox + 63.5, oy + 38.0, 13.0, 6.0), 0.0, fondo);

    let mut trabajo =
        egui::text::LayoutJob::simple(texto.to_string(), v.fuente(17.0), OSCURO, 186.0 * v.zoom);
    trabajo.wrap.max_rows = 2;
    trabajo.wrap.overflow_character = Some('…');
    let galeria = painter.layout_job(trabajo);
    painter.galley(v.p(ox + 12.0, oy + 5.0), galeria, OSCURO);
}

fn placa(painter: &Painter, v: &Vista, ox: f32, oy: f32, rol: &Rol, c: Color32) {
    let centro = ox + PUESTO_W / 2.0;
    let nombre = rol.nombre.to_uppercase();
    painter.text(
        v.p(centro + 2.0, oy + 184.0),
        Align2::CENTER_TOP,
        &nombre,
        v.fuente(20.0),
        Color32::BLACK,
    );
    painter.text(
        v.p(centro, oy + 182.0),
        Align2::CENTER_TOP,
        &nombre,
        v.fuente(20.0),
        Color32::WHITE,
    );

    let estado_txt = if rol.veces > 1 {
        format!("{} x{}", rol.estado.rotulo(), rol.veces)
    } else {
        rol.estado.rotulo().to_string()
    };
    let fuente = v.fuente(16.0);
    let ancho_modelo = painter
        .layout_no_wrap(rol.modelo.to_string(), fuente.clone(), OSCURO)
        .size()
        .x
        / v.zoom
        + 12.0;
    let ancho_estado = painter
        .layout_no_wrap(estado_txt.clone(), fuente.clone(), OSCURO)
        .size()
        .x
        / v.zoom
        + 12.0;
    let total = ancho_modelo + 6.0 + ancho_estado;
    let x0 = centro - total / 2.0;
    let y0 = oy + 204.0;

    let caja_modelo = v.r(x0, y0, ancho_modelo, 18.0);
    painter.rect_filled(caja_modelo, 0.0, c);
    painter.text(
        caja_modelo.center(),
        Align2::CENTER_CENTER,
        rol.modelo,
        fuente.clone(),
        hex(0x0c0b12),
    );

    let color_estado = match rol.estado {
        Estado::Trabajando => c,
        Estado::Listo => OK,
        Estado::Duda => DUDA,
        Estado::Error => MAL,
        Estado::Esperando => hex(0x8d88a8),
    };
    let caja_estado = v.r(x0 + ancho_modelo + 6.0, y0, ancho_estado, 18.0);
    painter.rect_filled(caja_estado, 0.0, hex(0x0f0d17));
    painter.rect_stroke(
        caja_estado,
        0.0,
        Stroke::new(
            2.0 * v.zoom,
            if rol.estado == Estado::Esperando {
                hex(0x2e2a40)
            } else {
                color_estado
            },
        ),
        StrokeKind::Inside,
    );
    painter.text(
        caja_estado.center(),
        Align2::CENTER_CENTER,
        estado_txt,
        fuente,
        color_estado,
    );
}

/// Piso de baldosas y pared con ventanas, reloj y letrero.
pub fn fondo(painter: &Painter, area: Rect, pared: f32, segundos: u64) {
    painter.rect_filled(area, 0.0, hex(0x2b2a33));
    let mut x = area.left();
    while x < area.right() {
        painter.line_segment(
            [Pos2::new(x, area.top()), Pos2::new(x, area.bottom())],
            Stroke::new(1.0, hex(0x24232b)),
        );
        x += 32.0;
    }
    let mut y = area.top() + pared;
    while y < area.bottom() {
        painter.line_segment(
            [Pos2::new(area.left(), y), Pos2::new(area.right(), y)],
            Stroke::new(1.0, hex(0x24232b)),
        );
        y += 32.0;
    }

    let muro = Rect::from_min_size(area.min, Vec2::new(area.width(), pared));
    painter.rect_filled(muro, 0.0, hex(0x3d3657));
    painter.rect_filled(
        Rect::from_min_size(
            Pos2::new(area.left(), muro.bottom()),
            Vec2::new(area.width(), 4.0),
        ),
        0.0,
        hex(0x2a2540),
    );
    painter.rect_filled(
        Rect::from_min_size(
            Pos2::new(area.left(), muro.bottom() + 4.0),
            Vec2::new(area.width(), 4.0),
        ),
        0.0,
        hex(0x1c1a26),
    );

    let medio = muro.center().y;
    let marco = hex(0x241f36);
    for fx in [0.12, 0.88] {
        let r = Rect::from_center_size(
            Pos2::new(area.left() + area.width() * fx, medio),
            Vec2::new(52.0, 22.0),
        );
        painter.rect_filled(r, 0.0, hex(0x9fd6ff));
        painter.rect_stroke(r, 0.0, Stroke::new(3.0, marco), StrokeKind::Inside);
        painter.line_segment(
            [
                Pos2::new(r.center().x, r.top()),
                Pos2::new(r.center().x, r.bottom()),
            ],
            Stroke::new(3.0, marco),
        );
        painter.line_segment(
            [
                Pos2::new(r.left(), r.center().y),
                Pos2::new(r.right(), r.center().y),
            ],
            Stroke::new(3.0, marco),
        );
    }

    // Reloj de pared: marca el tiempo del trabajo.
    let centro = Pos2::new(area.left() + area.width() * 0.32, medio);
    painter.circle_filled(centro, 12.0, hex(0xf4f1e8));
    painter.circle_stroke(centro, 12.0, Stroke::new(3.0, marco));
    let angulo = |vuelta: f32| -> Vec2 {
        Vec2::angled(vuelta * std::f32::consts::TAU - std::f32::consts::FRAC_PI_2)
    };
    painter.line_segment(
        [centro, centro + angulo((segundos % 60) as f32 / 60.0) * 8.0],
        Stroke::new(1.5, marco),
    );
    painter.line_segment(
        [
            centro,
            centro + angulo((segundos % 3600) as f32 / 3600.0) * 6.0,
        ],
        Stroke::new(2.0, marco),
    );

    let letrero = Rect::from_center_size(
        Pos2::new(area.left() + area.width() * 0.6, medio),
        Vec2::new(128.0, 22.0),
    );
    painter.rect_filled(letrero, 0.0, marco);
    painter.rect_stroke(
        letrero,
        0.0,
        Stroke::new(2.0, hex(0x6b5a2e)),
        StrokeKind::Inside,
    );
    painter.text(
        letrero.center(),
        Align2::CENTER_CENTER,
        "GINYU · EQUIPO",
        FontId::proportional(15.0),
        hex(0xffe9a8),
    );
}
