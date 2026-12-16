(function ($) {
  'use strict';

  var version = document.querySelector('meta[name="ginyu-version"]').content;
  var catalogo = 'iconos.json';
  var iconos = [];
  var idioma = elegirIdioma();

  function elegirIdioma() {
    var pedido = new URLSearchParams(location.search).get('lang');
    var guardado = null;
    try { guardado = localStorage.getItem('ginyu-idioma'); } catch (e) { guardado = null; }
    var valor = pedido || guardado || navigator.language || 'en';
    return valor.slice(0, 2).toLowerCase() === 'es' ? 'es' : 'en';
  }

  function t(es, en) { return idioma === 'es' ? es : en; }

  function traducir(texto) {
    return texto
      .replace(/\{\{([\s\S]*?)\|\|([\s\S]*?)\}\}/g, function (_, es, en) { return t(es, en); });
  }

  function icono(id) {
    var item = iconos.find(function (i) { return i.id === id; });
    return item ? item.svg.replace('<svg ', '<svg aria-hidden="true" ') : '';
  }

  function ponerIconos(texto) {
    return texto.replace(/\[\[([a-z-]+)\]\]/g, function (_, id) { return icono(id); });
  }

  function escapar(texto) {
    return texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function plano(texto) {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  function alinear(texto) {
    var lineas = texto.replace(/^\s*\n|\s+$/g, '').split('\n');
    var margen = Math.min.apply(null, lineas.filter(function (l) { return l.trim(); }).map(function (l) { return l.match(/^ */)[0].length; }));
    return lineas.map(function (l) { return l.slice(margen); }).join('\n');
  }

  function marca(clase, texto) { return '<span class="tk-' + clase + '">' + escapar(texto) + '</span>'; }

  function colorear(codigo, lenguaje) {
    if (lenguaje === 'HTML') {
      return codigo.split(/(<[^>]+>)/).map(function (parte) {
        if (parte.charAt(0) !== '<') return escapar(parte);
        return parte.replace(/(<\/?!?[\w-]+|\/?>)|([\w-]+)(=)?("[^"]*")?|([\s\S])/g, function (_, etiqueta, atributo, igual, cadena, resto) {
          if (etiqueta) return marca('etiqueta', etiqueta);
          if (atributo) return marca('atributo', atributo) + (igual || '') + (cadena ? marca('cadena', cadena) : '');
          return escapar(resto);
        });
      }).join('');
    }
    if (lenguaje === 'CSS') {
      return codigo.replace(/(--[\w-]+|[\w-]+(?=:\s))|(#[0-9a-f]{3,8}\b)|([^#\w-]|[\w-]+|#)/gi, function (_, propiedad, color, resto) {
        if (propiedad) return marca('atributo', propiedad);
        return color ? marca('cadena', color) : escapar(resto);
      });
    }
    return codigo.replace(/('(?:\\.|[^'\\])*')|\b(var|function|return|if|else|new|true|false|null|this|typeof)\b|\b(\d+)\b|([\w$]+|[\s\S])/g, function (_, cadena, clave, numero, resto) {
      if (cadena) return marca('cadena', cadena);
      if (clave) return marca('clave', clave);
      return numero ? marca('numero', numero) : escapar(resto);
    });
  }

  function copiar(texto, mensaje) {
    function listo() { avisar(mensaje || t('Código copiado.', 'Code copied.')); }
    function manual() {
      var caja = document.createElement('textarea');
      var foco = document.activeElement;
      caja.value = texto;
      caja.className = 'doc-oculto';
      document.body.appendChild(caja);
      caja.select();
      var bien = document.execCommand('copy');
      caja.remove();
      if (foco) foco.focus();
      if (bien) listo();
      else GinyuToast.error(t('El navegador no permitió copiar.', 'The browser blocked the copy.'), 'Error');
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texto).then(listo, manual);
    else manual();
  }

  function avisar(texto) {
    document.getElementById('estado').textContent = texto;
    GinyuToast.success(texto, t('Listo', 'Done'));
  }

  function bloque(lenguaje, codigo, completo) {
    var caja = document.createElement('div');
    caja.className = 'doc-codigo';
    caja.innerHTML = '<div class="doc-codigo-cab"><span>' + lenguaje + '</span>' +
      '<button type="button" class="gyu-btn-text gyu-btn-sm doc-marca-tema doc-ver" aria-expanded="false" hidden>' + t('Ver todo', 'Show all') + '</button>' +
      '<button type="button" class="gyu-btn-text gyu-btn-sm doc-marca-tema doc-copiar">' + t('Copiar', 'Copy') + '</button></div>' +
      '<pre tabindex="0" role="region" aria-label="' + t('Código ', 'Code ') + lenguaje + '"><code style="padding:0;background:none;font-size:inherit;overflow-wrap:normal">' + colorear(codigo, lenguaje) + '</code></pre>';
    caja.querySelector('.doc-copiar').addEventListener('click', function () { copiar(completo || codigo); });
    caja.querySelector('.doc-ver').addEventListener('click', function () {
      var abierto = caja.classList.toggle('doc-abierto');
      this.setAttribute('aria-expanded', abierto);
      this.textContent = abierto ? t('Ver menos', 'Show less') : t('Ver todo', 'Show all');
    });
    return caja;
  }

  function limpiarHtml(texto) {
    return alinear(texto).replace(/ (checked|multiple|disabled|readonly|selected|hidden|data-gyu-fecha)=""/g, ' $1');
  }

  function armarEjemplo(ejemplo) {
    var guiones = Array.prototype.map.call(ejemplo.querySelectorAll('script'), function (s) {
      var dato = { lenguaje: s.dataset.lenguaje || 'JavaScript', codigo: alinear(s.textContent).replace(/<\\\/script/g, '</script'), correr: !s.hasAttribute('data-solo') };
      s.remove();
      return dato;
    });
    var fuente = ejemplo.innerHTML;
    ejemplo.innerHTML = '';
    if (ejemplo.hasAttribute('data-codigo')) {
      ejemplo.classList.add('doc-solo-codigo');
    } else {
      var vista = document.createElement('div');
      vista.className = 'doc-vista';
      vista.innerHTML = ponerIconos(fuente);
      ejemplo.appendChild(vista);
    }
    if (fuente.trim()) {
      var html = limpiarHtml(fuente);
      ejemplo.appendChild(bloque('HTML', html.replace(/\[\[[a-z-]+\]\]/g, '<svg>…</svg>'), ponerIconos(html)));
    }
    guiones.forEach(function (g) {
      ejemplo.appendChild(bloque(g.lenguaje, g.codigo));
      if (g.correr && g.lenguaje === 'JavaScript') {
        try { new Function(g.codigo)(); } catch (e) { console.error('Ejemplo', ejemplo.closest('section').id, e); }
      }
    });
  }

  function armarTabla(origen) {
    var filas = alinear(origen.textContent).split('\n').map(function (l) { return l.split(' ~ '); });
    var opciones = origen.dataset.tabla === 'opciones';
    var titulos = opciones
      ? [t('Opción', 'Option'), t('Valor inicial', 'Default'), t('Qué hace', 'What it does')]
      : [origen.dataset.titulo || t('Clase', 'Class'), t('Uso', 'Use')];
    function celda(texto) { return escapar(texto).replace(/`([^`]+)`/g, '<code>$1</code>'); }
    var caja = document.createElement('div');
    caja.className = 'doc-tabla-caja';
    caja.tabIndex = 0;
    caja.setAttribute('role', 'region');
    caja.setAttribute('aria-label', titulos.join(', '));
    caja.innerHTML = '<table><thead><tr>' + titulos.map(function (x) { return '<th scope="col">' + x + '</th>'; }).join('') + '</tr></thead><tbody>' +
      filas.map(function (f) { return '<tr>' + f.map(function (c) { return '<td>' + celda(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    origen.replaceWith(caja);
  }

  function simularServidor() {
    $.ajaxTransport('+*', function (opciones) {
      if (opciones.url.indexOf('/demo/guardar') !== 0) return;
      var espera;
      return {
        send: function (_, terminar) {
          espera = setTimeout(function () { terminar(200, 'OK', { text: '{"success":true}' }); }, 1500);
        },
        abort: function () { clearTimeout(espera); }
      };
    });
  }

  function armarPortada() {
    var estados = {
      pagado: { tema: 'success', texto: t('Pagado', 'Paid') },
      pendiente: { tema: 'warning', texto: t('Pendiente', 'Pending') },
      enviado: { tema: 'info', texto: t('Enviado', 'Shipped') },
      anulado: { tema: 'danger', texto: t('Anulado', 'Cancelled') }
    };
    var pedidos = [
      ['1048', 'Lucía Ferrer', '2026-03-18', 1240.5, 'pagado'],
      ['1047', 'Tomás Aguilar', '2026-03-18', 386, 'pendiente'],
      ['1046', 'Renata Ibáñez', '2026-03-17', 2975.9, 'enviado'],
      ['1045', 'Bruno Salcedo', '2026-03-16', 118.4, 'anulado'],
      ['1044', 'Camila Duarte', '2026-03-16', 764, 'pagado'],
      ['1043', 'Iván Montoya', '2026-03-15', 1530.25, 'enviado'],
      ['1042', 'Elena Rivas', '2026-03-14', 92, 'pendiente'],
      ['1041', 'Óscar Medina', '2026-03-13', 648.7, 'pagado']
    ].map(function (p) { return { numero: p[0], cliente: p[1], fecha: p[2], total: p[3], estado: p[4] }; });

    var siguiente = 1049;
    var $filas = $('#pedidos-filas');

    function monto(n) { return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

    function visibles() {
      var q = plano($('#pedidos-buscar').val().trim());
      var estado = $('#pedidos-estado').val();
      return pedidos.filter(function (p) {
        return (!estado || p.estado === estado) && plano(p.numero + ' ' + p.cliente).indexOf(q) !== -1;
      });
    }

    function dibujar() {
      var lista = visibles();
      $filas.empty();
      lista.forEach(function (p) {
        var estado = estados[p.estado];
        var $fila = $('<tr></tr>');
        $('<td></td>').append($('<strong></strong>').text(p.cliente), $('<small></small>').text('#' + p.numero)).appendTo($fila);
        $('<td class="doc-opcional"></td>').text(p.fecha).appendTo($fila);
        $('<td class="doc-derecha"></td>').text(monto(p.total)).appendTo($fila);
        $('<td class="gyu-tabla-centro"></td>').append($('<span></span>').addClass('gyu-badge gyu-theme-' + estado.tema).text(estado.texto)).appendTo($fila);
        $('<td class="gyu-tabla-centro"></td>').append(
          $('<button type="button" class="gyu-btn-text gyu-theme-danger gyu-btn-icon"></button>')
            .attr('aria-label', t('Eliminar pedido ', 'Delete order ') + p.numero)
            .html(icono('eliminar-trazo'))
            .on('click', function () { eliminar(p); })
        ).appendTo($fila);
        $filas.append($fila);
      });
      $('#pedidos-total').text(lista.length);
      $('#pedidos-vacio').css('display', lista.length ? 'none' : 'flex');
    }

    function eliminar(p) {
      Swalert.confirmDelete({
        title: t('Eliminar pedido', 'Delete order'),
        text: t('El pedido ', 'Order ') + p.numero + t(' se quitará de la lista.', ' will be removed from the list.'),
        confirmButtonText: t('Eliminar', 'Delete'),
        cancelButtonText: t('Cancelar', 'Cancel')
      }).then(function (r) {
        if (!r.isConfirmed) return;
        pedidos.splice(pedidos.indexOf(p), 1);
        dibujar();
        $('#pedidos-buscar').trigger('focus');
        GinyuToast.success(t('Pedido eliminado.', 'Order deleted.'), t('Listo', 'Done'));
      });
    }

    $('#pedidos-buscar').on('input', dibujar);
    $('#pedidos-estado').on('change', dibujar).gyuSeleccion();
    $('#pedidos-exportar').on('click', function () {
      var csv = visibles().map(function (p) { return [p.numero, p.cliente, p.fecha, p.total, estados[p.estado].texto].join(','); }).join('\n');
      var enlace = document.createElement('a');
      enlace.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' }));
      enlace.download = t('pedidos.csv', 'orders.csv');
      enlace.click();
      setTimeout(function () { URL.revokeObjectURL(enlace.href); }, 1000);
    });
    $('#pedidos-nuevo').on('click', function () {
      pedidos.unshift({
        numero: String(siguiente++),
        cliente: t('Cliente nuevo', 'New customer'), fecha: '2026-03-19', total: 250, estado: 'pendiente'
      });
      $('#pedidos-buscar').val('');
      $('#pedidos-estado').val('').trigger('change');
      dibujar();
      GinyuToast.success(t('Pedido agregado.', 'Order added.'), t('Listo', 'Done'));
    });
    dibujar();
  }

  function armarCatalogo() {
    var $lista = $('#iconos-lista');
    var $estado = $('#iconos-categoria');
    if (!iconos.length) {
      $('#iconos-conteo').text(t('No se pudo cargar el catálogo. Revisa tu conexión y recarga la página.', 'The catalog could not be loaded. Check your connection and reload the page.'));
      return;
    }
    var nombres = { Acciones: 'Actions', General: 'General', 'Códigos': 'Codes', 'Navegación': 'Navigation', Archivos: 'Files', 'Logística': 'Logistics', Estados: 'States' };
    iconos.map(function (i) { return i.categoria; }).filter(function (c, n, a) { return a.indexOf(c) === n; }).forEach(function (c) {
      $('<option></option>').val(c).text(t(c, nombres[c] || c)).appendTo($estado);
    });
    function dibujar() {
      var palabras = plano($('#iconos-buscar').val()).split(/\s+/).filter(Boolean);
      var categoria = $estado.val();
      var lista = iconos.filter(function (i) {
        var texto = plano(i.id + ' ' + i.nombre + ' ' + i.etiquetas);
        return (!categoria || i.categoria === categoria) && palabras.every(function (p) { return texto.indexOf(p) !== -1; });
      });
      $lista.empty();
      lista.forEach(function (i) {
        $('<button type="button"></button>')
          .attr({ title: i.nombre, 'aria-label': t('Copiar SVG: ', 'Copy SVG: ') + i.id })
          .html(icono(i.id))
          .append($('<span></span>').text(i.id))
          .on('click', function () { copiar(i.svg, t('SVG copiado: ', 'SVG copied: ') + i.id); })
          .appendTo($('<li></li>').appendTo($lista));
      });
      $('#iconos-conteo').text(lista.length
        ? lista.length + t(' de ', ' of ') + iconos.length + t(' íconos. Haz clic en uno para copiar su SVG.', ' icons. Click one to copy its SVG.')
        : t('Ningún ícono coincide. Prueba otra palabra.', 'No icon matches. Try another word.'));
    }
    $('#iconos-buscar').on('input', dibujar);
    $estado.on('change', dibujar).gyuSeleccion({ buscadorPlaceholder: t('Buscar...', 'Search...') });
    dibujar();
  }

  function luz(hex) {
    var c = [1, 3, 5].map(function (i) {
      var v = parseInt(hex.substr(i, 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  function contraste(a, b) {
    var x = luz(a), y = luz(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }

  function mezclar(hex, otro, parte) {
    return '#' + [1, 3, 5].map(function (i) {
      var v = Math.round(parseInt(hex.substr(i, 2), 16) * (1 - parte) + parseInt(otro.substr(i, 2), 16) * parte);
      return ('0' + v.toString(16)).slice(-2);
    }).join('');
  }

  function armarColores() {
    var estilo = getComputedStyle(document.documentElement);
    $('#colores-lista').html(['primary', 'secondary', 'success', 'danger', 'warning', 'info', 'accent', 'marino', 'texto', 'linea', 'fondo-panel'].map(function (n) {
      var valor = estilo.getPropertyValue('--gyu-' + n).trim();
      return '<li><i style="background:' + valor + '"></i><span><strong>--gyu-' + n + '</strong><small>' + valor + '</small></span></li>';
    }).join(''));

    function cambiar() {
      var c = $('#color-base').val();
      var tinta = c;
      var suave = mezclar(c, '#ffffff', 0.88);
      while (contraste(tinta, suave) < 4.5) tinta = mezclar(tinta, '#000000', 0.08);
      var blanco = contraste(c, '#ffffff');
      var letra = blanco >= 4.5 || blanco >= contraste(c, '#1e293b') ? '#ffffff' : '#1e293b';
      var valores = { '--gyu-c': c, '--gyu-c-hover': mezclar(c, '#000000', 0.16), '--gyu-c-soft': suave, '--gyu-c-ink': tinta, '--gyu-c-contrast': letra };
      var muestra = document.getElementById('color-muestra');
      Object.keys(valores).forEach(function (k) { muestra.style.setProperty(k, valores[k]); });
      var codigo = '.gyu-theme-custom {\n' + Object.keys(valores).map(function (k) { return '    ' + k + ': ' + valores[k] + ';'; }).join('\n') + '\n}';
      $('#color-codigo').empty().append(bloque('CSS', codigo));
      var razon = contraste(c, letra);
      $('#color-contraste').text(t('Contraste del botón sólido: ', 'Solid button contrast: ') + razon.toFixed(2) + ':1. ' +
        (razon >= 4.5 ? t('Cumple AA.', 'Meets AA.') : t('No llega a 4.5:1; elige un tono más oscuro o más claro.', 'Below 4.5:1; pick a darker or lighter shade.')));
    }
    $('#color-base').on('input', cambiar);
    cambiar();
  }

  function armarMenu() {
    var $nav = $('#menu-grupos');
    var grupos = {
      inicio: t('Inicio', 'Getting started'), acciones: t('Acciones', 'Actions'), formularios: t('Formularios', 'Forms'),
      datos: t('Datos', 'Data'), estructura: t('Estructura', 'Structure'), avisos: t('Avisos', 'Feedback'), recursos: t('Recursos', 'Resources')
    };
    var secciones = $('main section').toArray();
    var lateral = document.getElementById('menu');
    var boton = document.getElementById('menu-boton');

    Object.keys(grupos).forEach(function (g) {
      var $grupo = $('<div></div>').append($('<h2></h2>').text(grupos[g]));
      var $ul = $('<ul></ul>').appendTo($grupo);
      secciones.filter(function (s) { return s.dataset.grupo === g; }).forEach(function (s) {
        var clases = (s.textContent.match(/gyu[-A-Z][\w-]*|Swalert|Ginyu\w+/g) || []).join(' ');
        $('<a></a>').attr({ href: '#' + s.id, 'data-busca': plano($(s).children('h2').text() + ' ' + (s.dataset.palabras || '') + ' ' + clases) })
          .text($(s).children('h2').text()).appendTo($('<li></li>').appendTo($ul));
      });
      $nav.append($grupo);
    });

    var $enlaces = $nav.find('a');

    function marcar() {
      var actual = null;
      secciones.forEach(function (s) { if (s.getBoundingClientRect().top < 140) actual = s; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) actual = secciones[secciones.length - 1];
      $enlaces.each(function () {
        if (actual && this.hash === '#' + actual.id) {
          if (this.hasAttribute('aria-current')) return;
          this.setAttribute('aria-current', 'true');
          var r = this.getBoundingClientRect(), l = lateral.getBoundingClientRect();
          if (l.height && (r.top < l.top || r.bottom > l.bottom)) lateral.scrollTop += r.top - l.top - l.height / 2;
        } else {
          this.removeAttribute('aria-current');
        }
      });
    }

    var pendiente = false;
    window.addEventListener('scroll', function () {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(function () { pendiente = false; marcar(); });
    }, { passive: true });
    marcar();

    function abrir(si) {
      lateral.classList.toggle('doc-abierto', si);
      document.body.classList.toggle('doc-bloqueado', si);
      boton.setAttribute('aria-expanded', si);
      $('main, footer').prop('inert', si);
    }
    boton.addEventListener('click', function () {
      var si = !lateral.classList.contains('doc-abierto');
      abrir(si);
      if (si) document.getElementById('menu-buscar').focus();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lateral.classList.contains('doc-abierto')) { abrir(false); boton.focus(); }
    });
    $enlaces.on('click', function () { abrir(false); });
    window.matchMedia('(min-width: 901px)').addEventListener('change', function (e) { if (e.matches) abrir(false); });

    $('#menu-buscar').on('input', function () {
      var palabras = plano(this.value).split(/\s+/).filter(Boolean);
      var total = 0;
      $enlaces.each(function () {
        var texto = this.dataset.busca;
        var si = palabras.every(function (p) { return texto.indexOf(p) !== -1; });
        this.parentNode.hidden = !si;
        total += si ? 1 : 0;
      });
      $nav.children().each(function () { this.hidden = !$(this).find('li:not([hidden])').length; });
      $('#menu-sin').text(total ? '' : t('Sin resultados. Prueba con el nombre de una clase.', 'No results. Try a class name.'));
    }).on('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var primero = $nav.find('li:not([hidden]) a')[0];
      if (primero && this.value.trim()) primero.click();
    });
  }

  function armarIdiomas() {
    document.querySelectorAll('[data-idioma]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.idioma === idioma);
      b.addEventListener('click', function () {
        if (b.dataset.idioma === idioma) return;
        try { localStorage.setItem('ginyu-idioma', b.dataset.idioma); } catch (e) { console.warn(e.message); }
        var actual = document.querySelector('#menu-grupos [aria-current]');
        location.assign(location.pathname + '?lang=' + b.dataset.idioma + (actual ? actual.hash : ''));
      });
    });
  }

  function iniciar(datos) {
    iconos = datos;
    document.documentElement.lang = idioma;
    document.querySelectorAll('[data-es]').forEach(function (e) {
      if (idioma !== 'es') return;
      if (e.hasAttribute('placeholder')) { e.placeholder = e.dataset.es; e.setAttribute('aria-label', e.dataset.es); }
      else if (e.hasAttribute('aria-label')) e.setAttribute('aria-label', e.dataset.es);
      else e.textContent = e.dataset.es;
    });
    document.getElementById('version').textContent = 'v' + version;
    document.getElementById('menu-icono').innerHTML = icono('buscar');
    simularServidor();

    var plantilla = document.createElement('template');
    plantilla.innerHTML = traducir(document.getElementById('plantilla').innerHTML);
    var contenido = document.getElementById('contenido');
    contenido.innerHTML = '';
    contenido.appendChild(plantilla.content);
    contenido.querySelectorAll('[data-iconos]').forEach(function (e) { e.innerHTML = ponerIconos(e.innerHTML); });
    contenido.querySelectorAll('script[data-tabla]').forEach(armarTabla);
    contenido.querySelectorAll('.doc-ejemplo:not([data-armado])').forEach(armarEjemplo);
    armarPortada();
    armarCatalogo();
    armarColores();
    document.querySelectorAll('.doc-codigo').forEach(function (c) {
      var pre = c.querySelector('pre');
      c.querySelector('.doc-ver').hidden = pre.scrollHeight <= pre.clientHeight + 4;
    });
    armarMenu();
    armarIdiomas();

    if (location.hash) {
      var destino = document.getElementById(location.hash.slice(1));
      if (destino) document.fonts.ready.then(function () { destino.scrollIntoView({ behavior: 'instant' }); });
    }
    document.body.dataset.listo = 'si';
  }

  $(function () {
    var control = new AbortController();
    var limite = setTimeout(function () { control.abort(); }, 5000);
    fetch(catalogo, { signal: control.signal })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .catch(function () { return []; })
      .then(function (datos) { clearTimeout(limite); iniciar(datos); });
  });
})(window.jQuery);
