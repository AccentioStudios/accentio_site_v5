# Lista de espera de Accentio Payments

El formulario de `/labs/payments` manda un correo de confirmación por Mailgun. Cuando la persona
abre el enlace y confirma, el sitio guarda su contacto en HubSpot y le avisa a Accentio.

## Configurarla

Necesitas permisos de administrador en HubSpot, en Mailgun, en Vercel y en el Nginx de Payments.

### 1. Crea las propiedades en HubSpot

En **Settings > Properties**, con **Contact properties** elegido, crea las cinco propiedades de la
tabla [Propiedades de HubSpot](#propiedades-de-hubspot). Copia el nombre interno letra por letra.

### 2. Crea la clave de HubSpot

1. Busca **Service Keys**. HubSpot la muestra en **Settings > Integrations** o en
   **Development > Keys**, según la cuenta.
2. Crea una clave con dos permisos: `crm.objects.contacts.read` y `crm.objects.contacts.write`.
3. Guarda el valor para `HUBSPOT_TOKEN`.

### 3. Prepara Mailgun

1. Elige un dominio verificado. El correo sale de `waitlist@<dominio>`.
2. Crea una clave de envío de ese dominio para `MAILGUN_API_KEY`.
3. Mira la región del dominio. Si es la Unión Europea, agrega
   `MAILGUN_API_URL=https://api.eu.mailgun.net`.

### 4. Carga las variables en Vercel

1. Genera la clave que firma los enlaces:

   ```bash
   node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
   ```

2. En **Settings > Environment Variables**, carga las variables de la tabla
   [Variables de entorno](#variables-de-entorno). Usa una `WAITLIST_SIGNING_KEY` distinta en
   Preview y en Production.
3. Vuelve a desplegar. Vercel aplica las variables en el despliegue siguiente.

### 5. Limita los envíos

En el **Firewall** de Vercel, crea una regla de límite por IP para `POST /api/payments/waitlist`.
Cada llamada válida manda un correo a la dirección que recibe, y el código no pone un tope.

### 6. Redirige la raíz de Payments

En el Nginx de `pay.accentiostudios.com`, agrega:

```nginx
location = / {
  return 302 https://accentiostudios.com/labs/payments;
}
```

El signo `=` limita la regla a la raíz. `/holder`, `/admin` y los links de pago siguen igual.

### 7. Compruébala

1. Abre `/es/labs/payments`, anótate con un correo tuyo y marca el consentimiento.
2. Abre el correo y pulsa **Confirmar**. La página dice que ya estás en la lista.
3. Busca el contacto en HubSpot y revisa las cinco propiedades.
4. Revisa que el aviso llegó a la dirección de `WAITLIST_NOTICE_TO`.
5. Abre el enlace otra vez. La página dice que ya estabas, y no llega otro aviso.

Si el formulario dice que no pudo mandar el correo, abre los logs de la función en Vercel y busca
`waitlist:`. El mensaje nombra la variable que falta, o el estado que devolvió HubSpot o Mailgun.

## Referencia

### Variables de entorno

| Variable | Obligatoria | Valor |
| --- | --- | --- |
| `WAITLIST_SIGNING_KEY` | Sí | Clave de 32 caracteres o más que firma los enlaces. Al cambiarla, los enlaces enviados dejan de servir |
| `HUBSPOT_TOKEN` | Sí | La Service Key de HubSpot |
| `MAILGUN_API_KEY` | Sí | La clave de envío del dominio |
| `MAILGUN_DOMAIN` | Sí | El dominio verificado que manda los correos |
| `WAITLIST_NOTICE_TO` | Sí | La dirección que recibe el aviso de cada persona nueva |
| `MAILGUN_API_URL` | No | Por defecto `https://api.mailgun.net` |
| `SITE_URL` | No | El origen de los enlaces del correo. Por defecto, el sitio en producción y la URL de la rama en un Preview |

### Propiedades de HubSpot

| Nombre interno | Tipo | Contenido |
| --- | --- | --- |
| `payments_waitlist_language` | Texto de una línea | `es`, `en` o `pt` |
| `payments_waitlist_signed_up_at` | Fecha y hora | Cuándo envió el formulario |
| `payments_waitlist_confirmed_at` | Fecha y hora | Cuándo confirmó. Con valor, la persona está en la lista |
| `payments_waitlist_consent_at` | Fecha y hora | Cuándo aceptó el consentimiento |
| `payments_waitlist_consent_text` | Texto de varias líneas | El texto que aceptó, palabra por palabra |

El sitio también escribe `email` al crear un contacto, y `company` en los nuevos y en los que la
tienen vacía.

### Respuestas de la API

| Ruta | `result` | Estado |
| --- | --- | --- |
| `POST /api/payments/waitlist` | `sent` | 200 |
| | `invalid_email`, `no_consent` | 400 |
| | `unavailable` | 503 |
| `POST /api/payments/waitlist/confirm` | `confirmed`, `already` | 200 |
| | `invalid` | 400 |
| | `expired` | 410 |
| | `unavailable` | 503 |

## Por qué funciona así

**HubSpot recibe a la persona cuando confirma.** Hasta ese momento los datos viajan firmados dentro
del enlace, así que nadie llena el CRM con correos ajenos. El enlace vence a los siete días.

**Los datos del enlace van después de `#`.** El navegador no manda esa parte al servidor, y los logs
de Vercel no guardan el correo de nadie. Por la misma razón apagamos el seguimiento de clics de
Mailgun, que cambiaría el enlace por uno suyo.

**Confirmar pide JavaScript.** Algunos programas de correo abren los enlaces para revisarlos. Una
visita sin JavaScript no confirma a nadie.

**El formulario responde igual a quien ya está en la lista.** Con otra respuesta, cualquiera podría
averiguar quién se anotó.

**La empresa escrita en HubSpot gana.** Alguien de Accentio pudo corregirla a mano.

**Un aviso que falla no deshace la confirmación.** El contacto ya está guardado, y el error queda en
los logs.
