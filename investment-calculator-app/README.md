# Investment Calculator

Aplicación React para estimar el crecimiento de una inversión a partir de un capital inicial, aportes anuales, rendimiento esperado y duración.

## Diseño

La interfaz se divide en componentes con responsabilidades concretas:

- `Header`: muestra el logo y el título.
- `UserInput`: presenta los cuatro campos de entrada.
- `Results`: renderiza los resultados anuales en una tabla.
- `App`: coordina los componentes, guarda los parámetros y decide qué contenido mostrar.

```text
src/
├── App.jsx
├── components/
│   ├── Header.jsx
│   ├── Results.jsx
│   └── UserInput.jsx
├── util/
│   └── investment.js
└── index.css
```

## Estado y flujo de datos

`App` mantiene un único objeto `investmentData` con `initialInvestment`, `annualInvestment`, `expectedReturn` y `duration`. `UserInput` recibe ese objeto como prop y muestra sus valores en inputs controlados.

Cuando cambia un campo, `UserInput` llama a `onChange` con el nombre del parámetro y su nuevo valor. `App` actualiza el estado creando un objeto nuevo y convirtiendo el valor del input a número.

Los resultados no se guardan en otro estado: se derivan de `investmentData` mediante `calculateInvestmentResults`, la función provista en `src/util/investment.js`.

## Cálculos y presentación

La función de utilidad calcula cada año el interés ganado y el valor de la inversión al final del año. `Results` usa esos datos para mostrar:

- Año
- Valor de la inversión
- Interés ganado durante el año
- Interés total acumulado
- Capital total invertido

El interés acumulado se calcula restando del valor final el capital inicial y todos los aportes anuales realizados hasta ese año. Los importes se muestran como moneda usando `formatter`, también provisto por la utilidad. Los inputs conservan valores numéricos sin formato monetario para que puedan editarse y utilizarse en los cálculos.

## Validación de duración

Si `duration` es menor que `1`, `App` muestra un mensaje informativo en lugar de la tabla. Para una duración igual o mayor que `1`, muestra los resultados.

## Ejecutar y validar

Iniciar el servidor de desarrollo:

```bash
npm run dev
```

Crear la compilación de producción:

```bash
npm run build
```

El build de producción se ejecutó correctamente. El script `npm run lint` está definido, pero actualmente ESLint no puede ejecutarse porque el proyecto no tiene un archivo de configuración de ESLint.
