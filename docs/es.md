# DualSun

Supervise sus paneles solares híbridos DualSun (electricidad y agua caliente) desde la nube de DualSun.

## Instalación

1. En Gladys, abra **Integraciones** y después la tienda de integraciones externas.
2. Busque **DualSun** y pulse **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abra la pestaña **Configuración**, introduzca el correo y la contraseña de su cuenta DualSun y use **Probar la conexión**. El intervalo de actualización es de 5 minutos por defecto (mínimo 1 minuto). Transporte: solo nube, sin acceso local.

## Dispositivos

Cada instalación de su cuenta se convierte en un dispositivo en la pestaña **Descubrimiento**, con cuatro sensores de solo lectura: potencia eléctrica (W), energía eléctrica de hoy (kWh), potencia térmica (W) y temperatura del agua (°C). Un sensor que la nube no informa queda vacío.

## Escenas y paneles

**Disparador** _Conexión de la instalación modificada_: se activa cuando una instalación pasa a estar en línea o fuera de línea (filtros: instalación y estado; variables: nombre de la instalación, nuevo estado). **Acción** _Actualizar datos de DualSun_: lee la nube de inmediato (salidas: número de instalaciones, potencia eléctrica total). **Widget** _Producción solar_: potencia y energía en directo de la primera instalación, instalaciones en línea y un botón de actualización.

## Límites

DualSun no publica una API pública documentada: los puntos de acceso de la nube usados aquí son una suposición y pueden requerir ajustes (están en `src/dualsun.js`). Gladys guarda su contraseña y nunca se registra.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-dualsun/issues).
