# DelValle en Render y Supabase

El servicio de Render sirve la interfaz y la API en el mismo dominio. Supabase Storage guarda el reporte, su respaldo y el hash de la contraseña. Solo el servidor accede a Storage. Se necesita un servicio web de una sola instancia y un proyecto dedicado de Supabase.

## 1. Preparar Supabase

1. Crea un proyecto Free en [Supabase](https://supabase.com/dashboard). Guarda la contraseña de la base en tu gestor de contraseñas.
2. En **Storage → New bucket**, crea `delvalle` con **Public bucket desactivado**. Mantenlo privado, sin políticas de acceso para clientes anónimos o autenticados. Debe admitir archivos XLSX y JSON. Si fijas un límite por archivo, elige al menos 5 MB.
3. En **Connect** o en la configuración del proyecto identifica su URL HTTPS. En **Settings → API Keys** crea una clave secreta exclusiva para el servidor. La contraseña de base de datos, la contraseña del tablero y la clave de API son tres valores distintos.

## 2. Crear el servicio gratuito

1. En [Render](https://dashboard.render.com/) elige **New → Blueprint**. Conecta GitHub y selecciona el repositorio de Reportes, rama `main`, archivo `render.yaml`. Revisa que solo aparezca un servicio web con plan **Free**.
2. Introduce los valores directamente en Render. El Blueprint los pide en la primera creación. Si usas un servicio existente, introduce los valores en **Environment**.

| Variable privada de Render | Valor |
| --- | --- |
| `SUPABASE_URL` | URL del proyecto como `https://<referencia>.supabase.co`, sin rutas adicionales. |
| `SUPABASE_SECRET_KEY` | Clave de servidor de Supabase que comienza por `sb_secret_`. |
| `ADMIN_PASSWORD` | Contraseña inicial única para `admin` de 12 a 256 caracteres. |

3. Aplica el Blueprint. Render instalará las dependencias, compilará ambas aplicaciones y ejecutará `npm start`. El servidor comprueba el bucket antes de arrancar. La ruta `/api/health` responde sin revelar los datos del libro.
4. Abre el enlace HTTPS de Render. Inicia sesión con `admin` y la contraseña inicial. Tras verificar el acceso, cambia la contraseña en **Mi cuenta**, vuelve a entrar y elimina la variable `ADMIN_PASSWORD` de Render. La aplicación vuelve a leer el hash guardado en Supabase al arrancar. Perder el objeto de la cuenta requeriría configurar de nuevo la contraseña inicial.
5. En la primera visita, elige un Excel de prueba compatible y comprueba la vista previa. Reinicia el servicio y verifica que puedes volver a iniciar sesión y ver los mismos registros. Luego usa **Subir Excel** para cargar el reporte autorizado. El Excel de la computadora y la cuenta local se mantienen separados del entorno de Render.

Nunca guardes el Excel, las credenciales ni las claves en GitHub. Evita el prefijo `VITE_` para estos secretos, porque Vite puede incluirlos en la aplicación pública.

## Actualizar el reporte

- Usa **Subir Excel** en el encabezado o en el menú de cuenta. **Actualizar datos** vuelve a consultar la versión activa.
- Elige un archivo `.xlsx` de hasta 5 MB. La aplicación comprueba el contenido, los encabezados, las hojas de detalle visibles conocidas por el lector y la existencia de registros. Un archivo cifrado o con macros no es compatible. El límite interno es de 48 MB descomprimidos y 1,500 entradas ZIP.
- Compara los registros, IDs de unidad, ingresos sin fecha y hojas. Si una hoja previa desaparece, verifica el archivo antes de reemplazar el reporte. La carga reemplaza el libro completo. Una misma unidad puede aparecer en varias filas.
- La vista previa caduca en diez minutos, se vincula a la sesión y no publica cambios. El servidor mantiene dos vistas previas como máximo. Si alguien actualizó el reporte antes de que confirmaras, actualiza los datos y vuelve a elegir tu archivo.
- Al publicar, el servidor guarda el libro con un identificador nuevo y después actualiza `active.json`. Retiene la versión anterior como respaldo. Conserva también tus originales fuera de la aplicación. Los demás equipos pueden pulsar **Actualizar datos** o esperar la consulta automática de cinco minutos.
- Las sesiones y las vistas previas viven en memoria. Los reinicios de Render requieren iniciar sesión de nuevo. Un servicio gratuito puede tardar en responder después de un periodo de inactividad. Si Supabase se pausa por inactividad, reactiva el proyecto desde su panel y reinicia el servicio.
- El despliegue automático por commit se deja apagado para evitar reinicios durante una carga. Las actualizaciones de código se publican con **Manual Deploy → Deploy latest commit**.

## Uso local

Ejecuta `npm ci` y `npm run dev` con Node 24. En ausencia de las variables de Supabase y de Render se usa la cuenta local existente. Hasta la primera publicación se lee el archivo configurado con `REPORT_PATH` o la ruta habitual de Descargas. Los archivos publicados se guardan en la carpeta privada de la cuenta local y dejan intacto el original. Para actualizar el reporte después de publicar, usa **Subir Excel**.

[Servicios gratuitos de Render](https://render.com/docs/free) · [Planes de Supabase](https://supabase.com/pricing) · [Claves de API de Supabase](https://supabase.com/docs/guides/api/api-keys)
