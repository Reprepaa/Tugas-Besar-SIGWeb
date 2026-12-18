
$(function () {
    "use strict";

    // ===== KONFIGURASI GEOSERVER =====
    var CFG = {
        gs: 'https://impose-brussels-reach-floating.trycloudflare.com',
        ws: 'tubes_sigweb',
        jalan: 'v_jalan_filter',
        kec: 'wilayah',
        statusTergenang: 'Tergenang'
    };

    var JALAN = CFG.ws + ':' + CFG.jalan;
    var OWS = CFG.gs + '/' + CFG.ws + '/ows';

    var FILTER = {
        fKec: 'kecamatan',
        fStatus: 'status',
        fKelas: 'kelas',
        fJenis: 'jenis_jalan'
    };

    // ===== WARNA KELAS GENANGAN =====
    var WARNA = {
        rendah: '#F4D03F',
        sedang: '#F39C32',
        tidak: '#27AE60',
        default: '#808080'
    };

    // ===== STYLE SLD UNTUK GEOSERVER =====
    var SLD_BODY = `
    <StyledLayerDescriptor version="1.0.0"
        xmlns="http://www.opengis.net/sld"
        xmlns:ogc="http://www.opengis.net/ogc"
        xmlns:xlink="http://www.w3.org/1999/xlink"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.opengis.net/sld
        http://schemas.opengis.net/sld/1.0.0/StyledLayerDescriptor.xsd">

        <NamedLayer>
            <Name>${JALAN}</Name>
            <UserStyle>
                <Title>Warna Kelas Genangan</Title>
                <FeatureTypeStyle>

                    <Rule>
                        <Name>Rendah</Name>
                        <ogc:Filter>
                            <ogc:PropertyIsEqualTo>
                                <ogc:PropertyName>kelas</ogc:PropertyName>
                                <ogc:Literal>Rendah</ogc:Literal>
                            </ogc:PropertyIsEqualTo>
                        </ogc:Filter>
                        <LineSymbolizer>
                            <Stroke>
                                <CssParameter name="stroke">${WARNA.rendah}</CssParameter>
                                <CssParameter name="stroke-width">3</CssParameter>
                                <CssParameter name="stroke-linecap">round</CssParameter>
                            </Stroke>
                        </LineSymbolizer>
                    </Rule>

                    <Rule>
                        <Name>Sedang</Name>
                        <ogc:Filter>
                            <ogc:PropertyIsEqualTo>
                                <ogc:PropertyName>kelas</ogc:PropertyName>
                                <ogc:Literal>Sedang</ogc:Literal>
                            </ogc:PropertyIsEqualTo>
                        </ogc:Filter>
                        <LineSymbolizer>
                            <Stroke>
                                <CssParameter name="stroke">${WARNA.sedang}</CssParameter>
                                <CssParameter name="stroke-width">3</CssParameter>
                                <CssParameter name="stroke-linecap">round</CssParameter>
                            </Stroke>
                        </LineSymbolizer>
                    </Rule>

                    <Rule>
                        <Name>Tidak Tergenang</Name>
                        <ogc:Filter>
                            <ogc:PropertyIsEqualTo>
                                <ogc:PropertyName>kelas</ogc:PropertyName>
                                <ogc:Literal>Tidak Tergenang</ogc:Literal>
                            </ogc:PropertyIsEqualTo>
                        </ogc:Filter>
                        <LineSymbolizer>
                            <Stroke>
                                <CssParameter name="stroke">${WARNA.tidak}</CssParameter>
                                <CssParameter name="stroke-width">3</CssParameter>
                                <CssParameter name="stroke-linecap">round</CssParameter>
                            </Stroke>
                        </LineSymbolizer>
                    </Rule>

                    <Rule>
                        <ElseFilter/>
                        <LineSymbolizer>
                            <Stroke>
                                <CssParameter name="stroke">${WARNA.default}</CssParameter>
                                <CssParameter name="stroke-width">2</CssParameter>
                            </Stroke>
                        </LineSymbolizer>
                    </Rule>

                </FeatureTypeStyle>
            </UserStyle>
        </NamedLayer>
    </StyledLayerDescriptor>`;

    function esc(s) {
        return String(s).replace(/'/g, "''");
    }

    function html(s) {
        return String(s == null ? '-' : s).replace(/[&<>"]/g, function (c) {
            return {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;'
            }[c];
        });
    }

    function galat(pesan) {
        $('#petaGalat').text(pesan).show();
    }

    // ===== PETA LEAFLET =====
    var map = L.map('map').setView([-7.30, 112.80], 12);

    var osm = L.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap'
        }
    ).addTo(map);

    var sat = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
            maxZoom: 19,
            attribution: 'Esri World Imagery'
        }
    );

    var kec = L.tileLayer.wms(
        CFG.gs + '/' + CFG.ws + '/wms',
        {
            layers: CFG.ws + ':' + CFG.kec,
            styles: 'line',
            format: 'image/png',
            transparent: true
        }
    );

    // Layer jalan dengan warna berdasarkan kelas genangan
   var jalan = L.tileLayer.wms(
    CFG.gs + '/' + CFG.ws + '/wms',
    {
        layers: JALAN,
        styles: 'warna_genangan',
        format: 'image/png',
        transparent: true,
        version: '1.1.1'
    }
).addTo(map);

    L.control.layers(
        {
            'Peta jalan': osm,
            'Citra satelit': sat
        },
        {
            'Jalan tergenang': jalan,
            'Batas kecamatan': kec
        }
    ).addTo(map);

    L.control.scale({
        imperial: false
    }).addTo(map);

    // ===== LEGENDA PETA =====
    var legenda = L.control({
        position: 'bottomright'
    });

    legenda.onAdd = function () {
        var div = L.DomUtil.create('div', 'peta-legend-map');

        div.innerHTML = `
            <h4>Legenda Genangan</h4>

            <div class="legend-item">
                <span class="legend-line rendah"></span>
                <span>Rendah</span>
            </div>

            <div class="legend-item">
                <span class="legend-line sedang"></span>
                <span>Sedang</span>
            </div>

            <div class="legend-item">
                <span class="legend-line tidak"></span>
                <span>Tidak Tergenang</span>
            </div>
        `;

        L.DomEvent.disableClickPropagation(div);
        return div;
    };

    legenda.addTo(map);

    // ===== FILTER CQL =====
    function buildCQL() {
        var w = [];

        $.each(FILTER, function (id, kolom) {
            var v = $('#' + id).val();

            if (v) {
                w.push(kolom + "='" + esc(v) + "'");
            }
        });

        var q = $.trim($('#fCari').val());

        if (q) {
            w.push("nama_jalan ILIKE '%" + esc(q) + "%'");
        }

        return w.join(' AND ');
    }

    // ===== HITUNG JUMLAH RUAS JALAN =====
    function hitung(cql) {
        var url = OWS +
            '?service=WFS&version=2.0.0&request=GetFeature&typeNames=' +
            JALAN + '&resultType=hits';

        if (cql) {
            url += '&cql_filter=' + encodeURIComponent(cql);
        }

        $.ajax({
            url: url,
            dataType: 'text'
        }).done(function (t) {
            var m = /numberMatched="(\d+)"/.exec(t);

            $('#petaHasil').html(
                m
                    ? '<b>' + Number(m[1]).toLocaleString('id-ID') +
                      '</b> ruas jalan tampil'
                    : 'Jumlah ruas tidak terbaca.'
            );

        }).fail(function () {
            $('#petaHasil').text('Jumlah ruas tidak terbaca.');
        });
    }

    // ===== TERAPKAN FILTER =====
    function terapkan() {
        var cql = buildCQL();

        jalan.setParams({
            CQL_FILTER: cql || 'INCLUDE'
        });

        hitung(cql);
        aturWarnaDropdown();
    }

    // ===== WARNA DROPDOWN KELAS GENANGAN =====
    function aturWarnaDropdown() {
        var nilai = String($('#fKelas').val() || '').toLowerCase();
        var wrapper = $('#fKelas').next('.nice-select');

        wrapper.removeClass(
            'kelas-rendah kelas-sedang kelas-tidak'
        );

        if (nilai === 'rendah') {
            wrapper.addClass('kelas-rendah');
        } else if (nilai === 'sedang') {
            wrapper.addClass('kelas-sedang');
        } else if (nilai === 'tidak tergenang') {
            wrapper.addClass('kelas-tidak');
        }

        // Beri warna pada setiap pilihan dropdown
        wrapper.find('.option').each(function () {
            var teks = $(this).attr('data-value');
            var v = String(teks || '').toLowerCase();

            if (v === 'rendah') {
                $(this).css({
                    'border-left': '4px solid ' + WARNA.rendah
                });
            } else if (v === 'sedang') {
                $(this).css({
                    'border-left': '4px solid ' + WARNA.sedang
                });
            } else if (v === 'tidak tergenang') {
                $(this).css({
                    'border-left': '4px solid ' + WARNA.tidak
                });
            }
        });
    }

    // ===== MUAT DATA DARI GEOSERVER =====
    function muatData() {
        var url = OWS +
            '?service=WFS&version=1.0.0&request=GetFeature&typeName=' +
            JALAN +
            '&outputFormat=application/json&propertyName=kecamatan,status,kelas,jenis_jalan';

        $.getJSON(url).done(function (d) {
            var fs = d.features.map(function (f) {
                return f.properties;
            });

            $.each(FILTER, function (id, kolom) {
                var nilai = [];

                fs.forEach(function (p) {
                    if (p[kolom] && nilai.indexOf(p[kolom]) < 0) {
                        nilai.push(p[kolom]);
                    }
                });

                nilai.sort();

                $('#' + id).append(
                    nilai.map(function (v) {
                        return '<option value="' + html(v) + '">' +
                            html(v) + '</option>';
                    }).join('')
                ).niceSelect('update');
            });

            var uniq = function (k) {
                var s = {};

                fs.forEach(function (p) {
                    if (p[k]) s[p[k]] = 1;
                });

                return Object.keys(s).length;
            };

            $('#cTotal').text(fs.length);

            $('#cTergenang').text(
                fs.filter(function (p) {
                    return p.status === CFG.statusTergenang;
                }).length
            );

            $('#cKec').text(uniq('kecamatan'));
            $('#cJenis').text(uniq('jenis_jalan'));

            terapkan();

        }).fail(function () {
            $('#petaHasil').text('Data belum termuat.');

            galat(
                'Tidak bisa mengambil data dari GeoServer. ' +
                'Pastikan GeoServer berjalan, nama layer benar, ' +
                'dan CORS sudah aktif.'
            );
        });
    }

    // ===== POPUP INFORMASI JALAN =====
    map.on('click', function (e) {
        var p = map.latLngToContainerPoint(e.latlng);

        var a = map.containerPointToLatLng([
            p.x - 8,
            p.y + 8
        ]);

        var b = map.containerPointToLatLng([
            p.x + 8,
            p.y - 8
        ]);

        var cql = 'BBOX(geom,' +
            a.lng + ',' + a.lat + ',' +
            b.lng + ',' + b.lat + ')';

        if (buildCQL()) {
            cql += ' AND ' + buildCQL();
        }

        var url = OWS +
            '?service=WFS&version=1.0.0&request=GetFeature&typeName=' +
            JALAN +
            '&outputFormat=application/json&maxFeatures=1&cql_filter=' +
            encodeURIComponent(cql);

        $.getJSON(url).done(function (d) {
            if (!d.features.length) return;

            var f = d.features[0].properties;

            L.popup()
                .setLatLng(e.latlng)
                .setContent(
                    '<b>' + html(f.nama_jalan) + '</b>' +
                    '<br>Status: ' + html(f.status) +
                    '<br>Kelas: ' + html(f.kelas) +
                    '<br>Jenis jalan: ' + html(f.jenis_jalan) +
                    '<br>Kecamatan: ' + html(f.kecamatan)
                )
                .openOn(map);
        });
    });

    // ===== EVENT FILTER =====
    $('#fKec, #fStatus, #fKelas, #fJenis').on(
        'change',
        terapkan
    );

    var tunda;

    $('#fCari').on('input', function () {
        clearTimeout(tunda);
        tunda = setTimeout(terapkan, 300);
    });

    // ===== RESET FILTER =====
    $('#btnReset').on('click', function () {
        $('#fKec, #fStatus, #fKelas, #fJenis')
            .val('')
            .niceSelect('update');

        $('#fCari').val('');

        terapkan();
    });

    // ===== FORM KONTAK =====
    $('#contact-form').on('submit', function (e) {
        e.preventDefault();

        $('.form-message').text(
            'Formulir ini belum terhubung ke server, jadi pesan belum terkirim.'
        );
    });

    // ===== JALANKAN =====
    muatData();

});
