# Motor de modelado: Sculta

Copia sin modificar de [wrong-nebula/sculta](https://github.com/wrong-nebula/sculta), licencia MIT (ver `LICENSE` en esta carpeta).

| Dato | Valor |
|---|---|
| Versión | 0.6.0 |
| Commit | 36d0cfe |
| Archivos | `lib/index.mjs`, `lib/edge.mjs`, `wasm/sculta.wasm` |
| SHA-256 de `sculta.wasm` | 9e923607191d44b9928927f1a94df6a74a9fc29715e7d245ec73e5c5582c7fda |

`sculta.wasm` es el binario que publica el autor en su repositorio; Telar no lo compila. No declara ninguna importación, así que no tiene acceso a archivos ni a la red: recibe texto y devuelve bytes.

Para actualizar: copiar los tres archivos y la licencia de una versión concreta, cambiar esta tabla y correr `npm run probar`.
