# Ameren Power Smart Pricing

Precios horarios de electricidad en tiempo real de Ameren Illinois (Power Smart Pricing).

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Ameren Power Smart Pricing** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abra la pestaña **Configuración**. No se necesita cuenta ni clave de API: la integración lee los precios públicos de Ameren Illinois (solo Estados Unidos).

- **Umbral de precio bajo / alto** ($/kWh): por debajo del bajo el nivel es _bajo_, desde el alto es _alto_, entre ambos _normal_ (por defecto 0,04 y 0,12).
- **Intervalo de actualización**: con qué frecuencia se leen los precios (300 s por defecto).
- Botón **Probar la conexión**: lee los precios ahora.

## Uso

Añada el dispositivo **Ameren Power Smart Pricing** desde la pestaña Descubrimiento. Tiene cuatro sensores en $/kWh: precio actual, precio de la próxima hora, promedio y máximo del día. Los precios son horarios, en hora central, y son precios de energía **sin cargos de entrega**. Ameren publica los precios del día siguiente por la tarde: hacia las 23:00 el precio de la próxima hora puede faltar, y una hora sin precio se omite (nunca se publica como 0).

## Escenas y paneles

- **Disparador «Nivel de precio cambiado»**: se dispara cuando el nivel pasa entre bajo, normal y alto (no en la primera lectura). Filtro por nuevo nivel; variables: `level`, `price`, `next_price`.
- **Acción «Actualizar los precios»**: lee los precios ahora; salidas: `current_price`, `next_price`, `level`.
- **Widget «Precio de la electricidad»**: precio actual y de la próxima hora, nivel, promedio y máximo de hoy, con un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-ameren-power-smart-pricing/issues).
